# StyleSphere

Premium mobile-first web prototype for AI Nail Studio and Fashion Designer Consultation.

## Demo accounts

Password for both: `demo1234`

- Customer: `aisha@stylesphere.app` → customer app
- Designer: `meera.kapoor@stylesphere.app` → designer portal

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

Vite + React + TypeScript SPA. Role-split route trees, Zustand stores per domain, and mock service abstractions (`AIAnalysisService`, `PaymentService`, `BookingService`, `ChatService`, `VoiceCallService`, `VideoCallService`) so real providers can replace prototypes later.

The app is Capacitor-wrap ready: no SSR, mobile viewport + safe areas, camera via file input, provider-agnostic call services. Native Android/iOS shells are intentionally not generated in this pass.

Mock analysis, payments, and calls are simulated. The UI does not claim live AI or live media.
