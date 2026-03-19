# Alatau Smart Mobile

Accessibility-first smart city assistant for Alatau Smart City, Kazakhstan.

## What is implemented

- Expo Router + TypeScript mobile app scaffold
- Calm, panic, and earthquake emergency UX modes
- Onboarding/profile-driven ranking and route defaults
- Home, search, place details, route planner, step-by-step navigation
- Safe points, support/volunteer flows, hazard reporting, ops moderation
- Seed demo data for places, safe points, hazards, routes, and city alerts
- Vision Assist demo pipeline for blind users: YOLO-style detections -> LLM narrative -> TTS playback
- Local persistence with Zustand + AsyncStorage
- Mock service layer plus explicit remote adapters for future backend/maps integration

## Run locally

```bash
npm install
npm start
```

## Tests

```bash
npm test -- --runInBand
npx tsc --noEmit
```

## Service modes

- Default: `mock`
- Future backend mode: set `EXPO_PUBLIC_DATA_MODE=remote`

In `remote` mode the app will use the adapters in `src/data/adapters/remote-services.ts`. Search, places, routing, hazards, support, and moderation still expect a real backend. Vision is handled separately and can run remotely while the rest of the app stays on mock mode.

## Vision pipeline

The blind-assist flow now supports three modes:

- `mock-yolo-llm-tts`: fully local demo detections and local guidance
- `alem-demo-llm`: demo detections + real AlemLLM summarization + Expo TTS
- `yolo-alem-direct`: YOLO endpoint + real AlemLLM summarization + Expo TTS
- `backend-proxy`: app sends the scene to a server-side `/vision/analyze` endpoint and expects a `VisionScanResult`

Recommended production setup:

- Keep `EXPO_PUBLIC_DATA_MODE=mock` until the main backend exists
- Use `EXPO_PUBLIC_VISION_PIPELINE_MODE=backend-proxy`
- Put the Alem key on the server, not in the mobile bundle

Local testing setup for Alem only:

1. Create an untracked `.env.local`
2. Set `EXPO_PUBLIC_VISION_PIPELINE_MODE=alem-demo-llm`
3. Set `EXPO_PUBLIC_ALEM_API_KEY=...`
4. Run `npx expo start --clear`

Direct client-side Alem mode is useful for development, but the key is exposed to the mobile client. Do not treat `EXPO_PUBLIC_ALEM_API_KEY` as production-safe.

YOLO endpoint contract for `yolo-alem-direct`:

```json
POST {EXPO_PUBLIC_YOLO_API_URL}
{
  "sceneId": "crosswalk-scene",
  "imageUrl": "https://...",
  "image_url": "https://...",
  "hint": "scene hint",
  "maxDetections": 8
}
```

Supported response shapes:

- `{ "detections": [...] }`
- `{ "predictions": [...] }`
- `{ "results": [...] }`

Each detection may include common YOLO fields such as `label`/`class_name`, `confidence`/`score`, and optional normalized geometry (`x`, `width`, `height` or `bbox`) so the app can infer left/center/right and rough distance.

## Platform integration variables

```bash
EXPO_PUBLIC_DATA_MODE=mock
EXPO_PUBLIC_API_BASE_URL=
EXPO_PUBLIC_MAP_PROVIDER=react-native-maps
EXPO_PUBLIC_AUTH_ENABLED=false
EXPO_PUBLIC_NOTIFICATIONS_ENABLED=false
EXPO_PUBLIC_VISION_PIPELINE_MODE=mock-yolo-llm-tts
EXPO_PUBLIC_VISION_PROXY_URL=
EXPO_PUBLIC_YOLO_API_URL=
EXPO_PUBLIC_YOLO_API_KEY=
EXPO_PUBLIC_ALEM_API_URL=https://llm.alem.ai/v1/chat/completions
EXPO_PUBLIC_ALEM_MODEL=alemllm
EXPO_PUBLIC_ALEM_API_KEY=
```

The hidden Ops screen shows current adapter readiness for backend, auth, notifications, maps, and the remote vision pipeline.
