import {
  Room,
  RoomEvent,
  Track,
  ConnectionState,
  type LocalTrackPublication,
  type RemoteTrack,
  type RemoteTrackPublication,
  type RemoteParticipant,
} from 'livekit-client'
import { supabase } from '../lib/supabaseClient'
import { useCallStore } from '../stores/callStore'

export type CallMediaMode = 'VOICE' | 'VIDEO'
export type CallAction = 'join' | 'accept' | 'reject' | 'end' | 'miss'

type TokenResponse = {
  token?: string
  url?: string
  roomName?: string
  callId?: string
  status?: string
  callType?: CallMediaMode
  error?: string
}

let room: Room | null = null
let durationTimer: number | undefined
let activeCallId: string | null = null
let joinGeneration = 0
let statusChannel: ReturnType<typeof supabase.channel> | null = null
let localVideoEl: HTMLVideoElement | null = null
let remoteVideoEl: HTMLVideoElement | null = null
let remoteAudioEl: HTMLAudioElement | null = null

function clearDurationTimer() {
  if (durationTimer) window.clearInterval(durationTimer)
  durationTimer = undefined
}

function patch(mode: CallMediaMode, data: Partial<ReturnType<typeof useCallStore.getState>['video']>) {
  if (mode === 'VOICE') useCallStore.getState().patchVoice(data)
  else useCallStore.getState().patchVideo(data)
}

function ensureRemoteAudio() {
  if (!remoteAudioEl) {
    remoteAudioEl = new Audio()
    remoteAudioEl.autoplay = true
    remoteAudioEl.setAttribute('playsinline', 'true')
  }
  return remoteAudioEl
}

function attachRemoteTrack(track: RemoteTrack) {
  if (track.kind === Track.Kind.Video && remoteVideoEl) {
    track.attach(remoteVideoEl)
    void remoteVideoEl.play().catch(() => undefined)
  }
  if (track.kind === Track.Kind.Audio) {
    const el = ensureRemoteAudio()
    track.attach(el)
    void el.play().catch(() => undefined)
  }
}

function friendlyCallError(message: string): string {
  if (/invalid API key|unauthorized|401/i.test(message)) {
    return 'Call server keys need updating. Set matching LiveKit API key & secret for this project, then retry.'
  }
  if (/Permission|NotAllowed|denied/i.test(message)) {
    return message
  }
  if (/Failed to fetch|network|WebSocket|signal connection/i.test(message)) {
    return 'Could not reach the call server. Check your connection and try again.'
  }
  return message
}

async function requestToken(
  bookingId: string,
  action: CallAction,
  callType: CallMediaMode,
  callId?: string | null,
): Promise<TokenResponse> {
  const { data, error } = await supabase.functions.invoke<TokenResponse>('livekit-token', {
    body: { bookingId, action, callType, callId: callId ?? undefined },
  })

  if (error) {
    const context = (error as { context?: Response }).context
    if (context) {
      try {
        const body = (await context.json()) as TokenResponse
        if (body?.error) throw new Error(friendlyCallError(body.error))
      } catch (parseError) {
        if (parseError instanceof Error && parseError.message !== error.message) throw parseError
      }
    }
    throw new Error(friendlyCallError(error.message))
  }
  if (!data || data.error) throw new Error(friendlyCallError(data?.error ?? 'LiveKit token request failed.'))
  return data
}

async function stopWatchingStatus() {
  if (statusChannel) {
    await supabase.removeChannel(statusChannel)
    statusChannel = null
  }
}

function watchCallStatus(bookingId: string, mode: CallMediaMode, callId: string | null) {
  void stopWatchingStatus()
  const filter = callId ? `id=eq.${callId}` : `booking_id=eq.${bookingId}`
  statusChannel = supabase
    .channel(`call-status:${bookingId}:${callId ?? 'open'}`)
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'calls', filter },
      (payload) => {
        const row = payload.new as { status?: string }
        if (row.status === 'REJECTED' || row.status === 'ENDED' || row.status === 'MISSED') {
          clearDurationTimer()
          void LiveKitCallService.disconnectRoomOnly()
          patch(mode, {
            status: 'ended',
            error:
              row.status === 'REJECTED'
                ? 'Call declined'
                : row.status === 'MISSED'
                  ? 'Call missed'
                  : null,
          })
          useCallStore.getState().setIncoming(null)
        }
        if (row.status === 'ACCEPTED') {
          const current = useCallStore.getState()[mode === 'VOICE' ? 'voice' : 'video']
          if (!current.startedAt) patch(mode, { startedAt: Date.now() })
        }
      },
    )
    .subscribe()
}

export const LiveKitCallService = {
  bindElements(opts: {
    localVideo?: HTMLVideoElement | null
    remoteVideo?: HTMLVideoElement | null
  }) {
    localVideoEl = opts.localVideo ?? null
    remoteVideoEl = opts.remoteVideo ?? null
    if (room && remoteVideoEl) {
      room.remoteParticipants.forEach((participant: RemoteParticipant) => {
        participant.trackPublications.forEach((pub: RemoteTrackPublication) => {
          if (pub.track) attachRemoteTrack(pub.track)
        })
      })
    }
    if (room && localVideoEl) {
      const localCam = room.localParticipant.getTrackPublication(Track.Source.Camera)
      if (localCam?.track) {
        localCam.track.attach(localVideoEl)
        void localVideoEl.play().catch(() => undefined)
      }
    }
  },

  getCallId() {
    return activeCallId
  },

  async join(bookingId: string, mode: CallMediaMode, action: CallAction = 'join') {
    const generation = ++joinGeneration
    patch(mode, {
      bookingId,
      status: 'connecting',
      muted: false,
      speakerOn: true,
      cameraOn: mode === 'VIDEO',
      startedAt: null,
      durationSeconds: 0,
      error: null,
    })

    const incomingCallId = useCallStore.getState().incoming?.callId ?? activeCallId
    const tokenRes = await requestToken(bookingId, action, mode, incomingCallId)
    if (generation !== joinGeneration) return

    activeCallId = tokenRes.callId ?? null
    patch(mode, { callId: activeCallId })
    watchCallStatus(bookingId, mode, activeCallId)

    if (!tokenRes.token || !tokenRes.url) {
      throw new Error('LiveKit is not configured on the server yet.')
    }
    if (!/^wss?:\/\//i.test(tokenRes.url)) {
      throw new Error(
        'Invalid LiveKit URL from server. Re-set LIVEKIT_URL to wss://<project>.livekit.cloud',
      )
    }

    await this.disconnectRoomOnly()
    if (generation !== joinGeneration) return

    room = new Room({
      adaptiveStream: true,
      dynacast: true,
      audioCaptureDefaults: { echoCancellation: true, noiseSuppression: true },
    })

    room
      .on(RoomEvent.TrackSubscribed, (track: RemoteTrack) => {
        attachRemoteTrack(track)
      })
      .on(RoomEvent.TrackUnsubscribed, (track: RemoteTrack) => {
        track.detach()
      })
      .on(RoomEvent.ParticipantConnected, (participant: RemoteParticipant) => {
        participant.trackPublications.forEach((pub: RemoteTrackPublication) => {
          if (pub.isSubscribed && pub.track) attachRemoteTrack(pub.track)
        })
      })
      .on(RoomEvent.ConnectionStateChanged, (state: ConnectionState) => {
        if (generation !== joinGeneration) return
        if (state === ConnectionState.Reconnecting) patch(mode, { status: 'reconnecting' })
        if (state === ConnectionState.Connected) {
          const current = useCallStore.getState()[mode === 'VOICE' ? 'voice' : 'video']
          patch(mode, {
            status: 'connected',
            startedAt: current.startedAt ?? Date.now(),
            error: null,
          })
        }
        if (state === ConnectionState.Disconnected) {
          const current = useCallStore.getState()[mode === 'VOICE' ? 'voice' : 'video']
          if (current.status !== 'ended') {
            patch(mode, { status: 'ended', error: current.error ?? 'Disconnected from call' })
          }
          clearDurationTimer()
        }
      })

    try {
      await room.connect(tokenRes.url, tokenRes.token)
      if (generation !== joinGeneration) {
        await this.disconnectRoomOnly()
        return
      }

      try {
        await room.localParticipant.setMicrophoneEnabled(true)
      } catch (mediaError) {
        throw new Error(
          mediaError instanceof Error && /Permission|NotAllowed|denied/i.test(mediaError.message)
            ? 'Microphone permission denied. Allow microphone access and try again.'
            : mediaError instanceof Error
              ? mediaError.message
              : 'Could not enable microphone',
        )
      }
      if (mode === 'VIDEO') {
        try {
          await room.localParticipant.setCameraEnabled(true)
        } catch (mediaError) {
          throw new Error(
            mediaError instanceof Error && /Permission|NotAllowed|denied/i.test(mediaError.message)
              ? 'Camera permission denied. Allow camera access and try again.'
              : mediaError instanceof Error
                ? mediaError.message
                : 'Could not enable camera',
          )
        }
      }
    } catch (error) {
      if (generation !== joinGeneration) return
      const raw = error instanceof Error ? error.message : 'Could not connect to LiveKit'
      const message = friendlyCallError(raw)
      patch(mode, {
        status: 'ended',
        error: message,
      })
      await this.disconnectRoomOnly()
      throw new Error(message)
    }

    if (generation !== joinGeneration) return

    const localCam = room.localParticipant.getTrackPublication(Track.Source.Camera)
    if (localCam?.track && localVideoEl) {
      localCam.track.attach(localVideoEl)
      void localVideoEl.play().catch(() => undefined)
    }

    room.remoteParticipants.forEach((participant: RemoteParticipant) => {
      participant.trackPublications.forEach((pub: RemoteTrackPublication) => {
        if (pub.track) attachRemoteTrack(pub.track)
      })
    })

    const startedAt = Date.now()
    patch(mode, {
      status: 'connected',
      startedAt,
      durationSeconds: 0,
      callId: activeCallId,
    })

    clearDurationTimer()
    durationTimer = window.setInterval(() => {
      const session = useCallStore.getState()[mode === 'VOICE' ? 'voice' : 'video']
      if (!session.startedAt || session.status !== 'connected') return
      patch(mode, { durationSeconds: Math.floor((Date.now() - session.startedAt) / 1000) })
    }, 1000)
  },

  async accept(bookingId: string, mode: CallMediaMode) {
    return this.join(bookingId, mode, 'accept')
  },

  async reject(bookingId: string, mode: CallMediaMode) {
    const callId = useCallStore.getState().incoming?.callId ?? activeCallId
    await requestToken(bookingId, 'reject', mode, callId)
    useCallStore.getState().setIncoming(null)
    await this.reset(mode)
  },

  async miss(bookingId: string, mode: CallMediaMode) {
    const callId = useCallStore.getState().incoming?.callId ?? activeCallId
    await requestToken(bookingId, 'miss', mode, callId)
    useCallStore.getState().setIncoming(null)
    await this.reset(mode)
  },

  async leave(mode: CallMediaMode) {
    joinGeneration += 1
    const bookingId = useCallStore.getState()[mode === 'VOICE' ? 'voice' : 'video'].bookingId
    if (bookingId) {
      try {
        await requestToken(bookingId, 'end', mode, activeCallId)
      } catch {
        // still disconnect locally
      }
    }
    await this.disconnectRoomOnly()
    await stopWatchingStatus()
    patch(mode, { status: 'ended' })
    clearDurationTimer()
  },

  async disconnectRoomOnly() {
    if (room) {
      room.localParticipant.trackPublications.forEach((pub: LocalTrackPublication) => {
        pub.track?.detach()
        pub.track?.stop()
      })
      await room.disconnect()
      room = null
    }
    remoteAudioEl?.pause()
    remoteAudioEl = null
  },

  async reset(mode: CallMediaMode) {
    joinGeneration += 1
    clearDurationTimer()
    await stopWatchingStatus()
    await this.disconnectRoomOnly()
    activeCallId = null
    if (mode === 'VOICE') useCallStore.getState().resetVoice()
    else useCallStore.getState().resetVideo()
  },

  /** Soft cleanup for React StrictMode remount — do not wipe call state mid-join. */
  async softDisconnect() {
    joinGeneration += 1
    clearDurationTimer()
    await this.disconnectRoomOnly()
  },

  async toggleMute(mode: CallMediaMode) {
    const session = useCallStore.getState()[mode === 'VOICE' ? 'voice' : 'video']
    const next = !session.muted
    if (room) await room.localParticipant.setMicrophoneEnabled(!next)
    patch(mode, { muted: next })
  },

  async toggleCamera() {
    const session = useCallStore.getState().video
    const next = !session.cameraOn
    if (room) await room.localParticipant.setCameraEnabled(next)
    patch('VIDEO', { cameraOn: next })
  },

  toggleSpeaker(mode: CallMediaMode) {
    const session = useCallStore.getState()[mode === 'VOICE' ? 'voice' : 'video']
    const next = !session.speakerOn
    if (remoteAudioEl) remoteAudioEl.muted = !next
    if (remoteVideoEl) remoteVideoEl.muted = !next
    patch(mode, { speakerOn: next })
  },
}
