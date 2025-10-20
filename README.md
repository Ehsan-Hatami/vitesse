# Payments Prototype (Static Data + Simulated Realtime)

This is a minimal React + TypeScript prototype demonstrating:

- Simple merchant dashboard
- Single payment creation with dynamic fields by country/method
- Batch CSV upload: parse → validate → preview → create
- Tracking dashboard with filters and simulated realtime updates
- Notifications for success/failure

## Tech
- React 18, Vite, TypeScript
- Zod for schema validation
- EventTarget-based realtime simulator

## Getting Started

```bash
# Install deps
npm install

# Start dev server
npm run dev

# Build / Preview
npm run build
npm run preview
```

Open the app at http://localhost:5173/

## CSV Format
Headers (lower/upper case ignored by parser):
```
amountMinor,currency,country,method,beneficiaryName,beneficiaryAccount,sortCode,routingNumber,iban,reference
```

## Notes
- Realtime is simulated, randomly transitioning pending payments to succeeded/failed.
- Data is in-memory only; page refresh clears state.
- IBAN/ACH/Sort-code format checks here are simplified for demo purposes.

## Demo data and tracking behavior
- On app load, the dashboard is seeded with static demo payments from `src/static/seed.ts`. This resets on full page refresh.
- When you create a new payment (single or via batch upload), it is appended to the in-memory list immediately and shown on the Tracking Dashboard.
- New payments are assigned a random status (`pending`/`succeeded`/`failed`) for demonstration.
- Refreshing the page restores only the original static payments (your added ones are not persisted by design for this prototype).
- The Tracking Dashboard always reads the current in-memory list; there is no backend or database.
