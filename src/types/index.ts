export type Role = 'CUSTOMER' | 'DESIGNER'

export type ConsultationType = 'CHAT' | 'VOICE' | 'VIDEO'

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'NO_SHOW'

export type Weekday =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday'

export type CallStatus =
  | 'idle'
  | 'waiting'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'ended'

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'

export interface User {
  id: string
  role: Role
  name: string
  email: string
  password: string
  avatarUrl: string
  phone?: string
}

export type ComplexionId = 'fair' | 'light' | 'medium' | 'wheatish' | 'tan' | 'deep'

export type StylePreferenceId =
  | 'casual'
  | 'work'
  | 'traditional'
  | 'western'
  | 'bridal'
  | 'party'
  | 'minimal'
  | 'street'
  | 'sustainable'
  | 'vacation'

export interface CustomerPersona {
  userId: string
  name: string
  age: number
  complexion: ComplexionId
  stylePreferences: StylePreferenceId[]
  photoUrl: string
  updatedAt: string
}

export interface DesignerPersona {
  userId: string
  name: string
  photoUrl: string
  title: string
  city: string
  yearsExperience: number
  languages: string[]
  specialties: string[]
  styleFocus: StylePreferenceId[]
  bio: string
  aboutStudio: string
  updatedAt: string
}

export interface TimeRange {
  start: string
  end: string
}

export interface DayAvailability {
  enabled: boolean
  start: string
  end: string
  breaks: TimeRange[]
}

export interface DesignerAvailability {
  designerId: string
  weekly: Record<Weekday, DayAvailability>
  durations: number[]
  blockedDates: string[]
  bufferMinutes: number
}

export interface DesignerPricing {
  CHAT: number
  VOICE: number
  VIDEO: number
}

export interface DesignerPortfolioItem {
  id: string
  designerId: string
  imageUrl: string
  caption: string
}

export interface Designer {
  id: string
  userId: string
  name: string
  professionalTitle: string
  bio: string
  avatarUrl: string
  specialties: string[]
  expertise: string[]
  experienceYears: number
  languages: string[]
  rating: number
  reviewCount: number
  pricing: DesignerPricing
  priceBasisMinutes: number
  online: boolean
  featured: boolean
  verified: boolean
  location: string
  clientsServed: number
}

export interface Booking {
  id: string
  customerId: string
  designerId: string
  type: ConsultationType
  duration: number
  date: string
  startTime: string
  endTime: string
  price: number
  serviceFee: number
  total: number
  status: BookingStatus
  note?: string
  designerNotes?: string
  consultationStartedAt?: string
  consultationEndedAt?: string
  createdAt: string
  customerName?: string
  customerAvatarUrl?: string
  /** True when customer asked to start as soon as designer accepts */
  instant?: boolean
}

export interface Consultation {
  id: string
  bookingId: string
  startedAt?: string
  endedAt?: string
}

export interface ChatMessage {
  id: string
  bookingId: string
  senderId: string
  text: string
  attachmentName?: string
  fromAI?: boolean
  createdAt: string
}

export type FashionOrderStatus =
  | 'NEW'
  | 'ACCEPTED'
  | 'DESIGNING'
  | 'AWAITING_APPROVAL'
  | 'IN_PROGRESS'
  | 'READY'
  | 'COMPLETED'
  | 'CANCELLED'

export interface FashionOrder {
  id: string
  designerId: string
  customerId: string
  title: string
  serviceType: string
  referenceImageUrl?: string
  orderDate: string
  deliveryDate: string
  total: number
  advance: number
  status: FashionOrderStatus
  notes: string
  progressNotes: string[]
  previewImageUrl?: string
  createdAt: string
}

export type CallInviteStatus = 'ringing' | 'accepted' | 'declined' | 'ended' | 'cancelled'

export interface CallInvite {
  id: string
  bookingId: string
  type: 'VOICE' | 'VIDEO'
  fromUserId: string
  toUserId: string
  status: CallInviteStatus
  createdAt: string
}

export type PaymentMethod = 'UPI' | 'CARD' | 'NETBANKING' | 'WALLET'

export interface Payment {
  id: string
  bookingDraftKey?: string
  bookingId?: string
  amount: number
  currency: 'INR'
  status: 'PENDING' | 'SUCCESS' | 'FAILED'
  provider: 'mock'
  method?: PaymentMethod
  methodLabel?: string
  createdAt: string
}

export interface EarningTransaction {
  id: string
  designerId: string
  bookingId: string
  amount: number
  type: ConsultationType | 'REFUND' | 'FEE' | 'EXPENSE'
  status: 'COMPLETED' | 'PENDING_PAYOUT'
  createdAt: string
  label: string
}

export interface Review {
  id: string
  designerId: string
  customerId: string
  customerName: string
  rating: number
  text: string
  createdAt: string
  serviceType?: ConsultationType
  reply?: string
}

export interface TimeSlot {
  startTime: string
  endTime: string
}

export interface BookingDraft {
  designerId: string
  type: ConsultationType
  packageId: string
  packageName: string
  duration: number
  date: string
  startTime: string
  endTime: string
  price: number
  serviceFee: number
  total: number
  note?: string
  instant?: boolean
}

export interface DesignerFilters {
  specialty?: string
  maxPrice?: number
  minRating?: number
  availability?: 'any' | 'today' | 'online'
  consultationType?: ConsultationType | 'ALL'
  query?: string
  sort?: 'recommended' | 'rating' | 'popular' | 'price_asc' | 'available' | 'for_you'
  needs?: StylePreferenceId[]
}

export type FavoriteType = 'designer'

export interface Favorite {
  id: string
  userId: string
  type: FavoriteType
  targetId: string
  createdAt: string
}

export type NotificationKind =
  | 'booking'
  | 'message'
  | 'payment'
  | 'reminder'
  | 'recommendation'
  | 'call'
  | 'order'
  | 'review'
  | 'system'

export interface AppNotification {
  id: string
  userId: string
  kind: NotificationKind
  title: string
  body: string
  href?: string
  read: boolean
  createdAt: string
}

export type WardrobeCategory =
  | 'all'
  | 'tops'
  | 'jackets'
  | 'bottoms'
  | 'footwear'
  | 'accessories'
  | 'ethnic'

export type WardrobeLayerSlot = 'base' | 'bottom' | 'top' | 'outer' | 'footwear' | 'accessory'

export interface WardrobeItem {
  id: string
  name: string
  category: Exclude<WardrobeCategory, 'all'>
  slot: WardrobeLayerSlot
  price: number
  compareAt?: number
  rating: number
  imageUrl: string
  layerUrl: string
  brand?: string
  tags?: string[]
}
