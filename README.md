# StyleSphere

Premium mobile-first web prototype for fashion designer consultations — chat, scheduled voice calls, and video calls.

## Demo accounts

Password for both: `demo1234`

- Customer: `aisha@stylesphere.app` → browse designers, schedule consultations, chat and join calls
- Designer: `meera.kapoor@stylesphere.app` → accept requests, message clients, start voice/video calls

## Scripts

```bash
npm install
npm run assets
npm run dev
npm run lint
npm run typecheck
npm run build
```

## Architecture

Vite + React + TypeScript SPA. Role-split route trees, Zustand stores per domain, and mock service abstractions (`PaymentService`, `BookingService`, `ChatService`, `VoiceCallService`, `VideoCallService`) so real providers can replace prototypes later.

The app is Capacitor-wrap ready: no SSR, mobile viewport + safe areas, provider-agnostic call services. Native Android/iOS shells are intentionally not generated in this pass.

Payments and calls are simulated. The UI does not claim live media.
