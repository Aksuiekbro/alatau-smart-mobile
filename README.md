# Alatau Smart Mobile

Accessibility-first smart city assistant for Alatau Smart City, Kazakhstan.

## What is implemented

- Expo Router + TypeScript mobile app scaffold
- Calm, panic, and earthquake emergency UX modes
- Onboarding/profile-driven ranking and route defaults
- Home, search, place details, route planner, step-by-step navigation
- Safe points, support/volunteer flows, hazard reporting, ops moderation
- Seed demo data for places, safe points, hazards, routes, and city alerts
- Vision Assist pipeline for blind users: detector -> narration -> TTS, with a path toward on-device YOLO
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

The blind-assist flow is now split into independent detection and narration layers:

- Detection:
  - `demo`
  - `remote-yolo`
  - `on-device-yolo`
- Narration:
  - `local-template`
  - `alem-direct`
  - `backend-proxy`

Legacy `EXPO_PUBLIC_VISION_PIPELINE_MODE` is still supported and now maps into these two layers automatically.

Recommended production setup:

- Keep `EXPO_PUBLIC_DATA_MODE=mock` until the main backend exists
- Prefer `on-device-yolo` for detection and `backend-proxy` or `alem-direct` for narration
- Put the Alem key on the server when possible, not in the mobile bundle

Recommended on-device architecture:

1. Export `yolo26n` or another small YOLO model to `CoreML` for iOS or `TFLite` / `ONNX` for Android
2. Run detection on-device in a custom Expo dev build
3. Send only detections, not the full image, to Alem when possible
4. Keep local template narration as an offline fallback

Current state of this repo:

- Camera capture is implemented
- The app now has an explicit on-device detector boundary
- Dev-build support is configured with `expo-dev-client`
- The native inference bridge is still a placeholder and must be implemented next with Core ML, TFLite, or ONNX Runtime

Local testing setup for direct Alem narration:

1. Create an untracked `.env.local`
2. Set `EXPO_PUBLIC_VISION_DETECTION_MODE=demo`
3. Set `EXPO_PUBLIC_VISION_NARRATION_MODE=alem-direct`
4. Set `EXPO_PUBLIC_ALEM_API_KEY=...`
5. Run `npx expo start --clear`

Direct client-side Alem mode is useful for development, but the key is exposed to the mobile client. Do not treat `EXPO_PUBLIC_ALEM_API_KEY` as production-safe.

Local testing setup for future on-device YOLO:

1. Create an untracked `.env.local`
2. Set `EXPO_PUBLIC_VISION_DETECTION_MODE=on-device-yolo`
3. Set `EXPO_PUBLIC_VISION_NARRATION_MODE=alem-direct` or `local-template`
4. Set `EXPO_PUBLIC_VISION_ON_DEVICE_RUNTIME=coreml` on iOS or `tflite` / `onnx` for Android
5. Set `EXPO_PUBLIC_VISION_ON_DEVICE_MODEL=yolo26n`
6. Set `EXPO_PUBLIC_DEV_BUILD_ENABLED=true`
7. Run `npm run ios:dev` or `npm run android:dev`

The current implementation will route through the native detector boundary and show placeholder detections until the actual native bridge is added.

YOLO endpoint contract for `remote-yolo`:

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
EXPO_PUBLIC_VISION_DETECTION_MODE=demo
EXPO_PUBLIC_VISION_NARRATION_MODE=local-template
EXPO_PUBLIC_VISION_ON_DEVICE_RUNTIME=mock-native
EXPO_PUBLIC_VISION_ON_DEVICE_MODEL=yolo26n
EXPO_PUBLIC_DEV_BUILD_ENABLED=false
EXPO_PUBLIC_VISION_PROXY_URL=
EXPO_PUBLIC_YOLO_API_URL=
EXPO_PUBLIC_YOLO_API_KEY=
EXPO_PUBLIC_ALEM_API_URL=https://llm.alem.ai/v1/chat/completions
EXPO_PUBLIC_ALEM_MODEL=alemllm
EXPO_PUBLIC_ALEM_API_KEY=
```

## Dev build commands

```bash
npm run start:dev-client
npm run ios:dev
npm run android:dev
```

The hidden Ops screen shows current adapter readiness for backend, auth, notifications, maps, dev-build support, on-device vision, and the remote vision pipeline.
