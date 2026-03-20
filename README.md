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
- iOS now has a native Core ML bridge in the local Expo module at `modules/my-module/ios/AlatauVisionKitModule.swift`
- The bridge expects a compiled Core ML bundle named `yolo26n.mlmodelc` under `modules/my-module/ios/Models`
- Android now has a native TensorFlow Lite bridge in the local Expo module at `modules/my-module/android/src/main/java/expo/modules/mymodule/AlatauVisionKitModule.kt`
- The Android bridge now ships with `yolo26n.tflite` under `modules/my-module/android/src/main/assets/models`

Local testing setup for direct Alem narration:

1. Create an untracked `.env.local`
2. Set `EXPO_PUBLIC_VISION_DETECTION_MODE=demo`
3. Set `EXPO_PUBLIC_VISION_NARRATION_MODE=alem-direct`
4. Set `EXPO_PUBLIC_ALEM_API_KEY=...`
5. Run `npx expo start --clear`

Direct client-side Alem mode is useful for development, but the key is exposed to the mobile client. Do not treat `EXPO_PUBLIC_ALEM_API_KEY` as production-safe.

Direct image-to-LLM mode for simulator or fast demos:

1. Set `EXPO_PUBLIC_VISION_NARRATION_MODE=alem-direct`
2. Set `EXPO_PUBLIC_ALEM_MODEL=qwen3`
3. Set `EXPO_PUBLIC_VISION_DIRECT_IMAGE_TO_LLM=true`
4. You may leave detection on `demo` if you want to bypass YOLO entirely for the live capture path

When `EXPO_PUBLIC_VISION_DIRECT_IMAGE_TO_LLM=true`, the app sends the captured image or seeded scene image directly to the configured Alem-compatible model using OpenAI-style `image_url` content. This has been verified to work with `qwen3` on `https://llm.alem.ai/v1/chat/completions`.

Local simulator setup with YOLO running on the Mac:

1. Install the Python dependencies:
```bash
python3 -m pip install -r tools/requirements-yolo-server.txt
```
2. Start the local detector on the Mac:
```bash
npm run vision:mac
```
3. Create an untracked `.env.local` with:
```bash
EXPO_PUBLIC_VISION_DETECTION_MODE=remote-yolo
EXPO_PUBLIC_YOLO_API_URL=http://127.0.0.1:8008/detect
EXPO_PUBLIC_VISION_NARRATION_MODE=alem-direct
EXPO_PUBLIC_ALEM_API_KEY=...
```
4. Start the app for simulator testing:
```bash
npm start -- --clear
```

In iOS Simulator, `127.0.0.1` points to the Mac, so the app can call the local YOLO server directly. If you only want to test detector output without the LLM, set `EXPO_PUBLIC_VISION_NARRATION_MODE=local-template`.

By default the Mac server uses `yolo11n.pt`, because Ultralytics can fetch and run it immediately in Python. If you have a local `yolo26n.pt` file and want the simulator server to use that instead, run:

```bash
ALATAU_YOLO_MODEL=/absolute/path/to/yolo26n.pt npm run vision:mac
```

The local YOLO server exposes:

- `GET /health`
- `POST /detect`

`POST /detect` accepts the same image fields the app already sends: `imageDataUri`, `imageBase64`, `imageUri`, or `imageUrl`.

Local testing setup for future on-device YOLO:

1. Create an untracked `.env.local`
2. Set `EXPO_PUBLIC_VISION_DETECTION_MODE=on-device-yolo`
3. Set `EXPO_PUBLIC_VISION_NARRATION_MODE=alem-direct` or `local-template`
4. Set `EXPO_PUBLIC_VISION_ON_DEVICE_RUNTIME=coreml` on iOS or `tflite` for Android
5. Set `EXPO_PUBLIC_VISION_ON_DEVICE_MODEL=yolo26n`
6. Set `EXPO_PUBLIC_DEV_BUILD_ENABLED=true`
7. Run `npm run ios:dev` or `npm run android:dev`

The current implementation will route through the native detector boundary and fall back cleanly until the platform-specific model asset is packaged.

## iOS first path

The iOS-first detector is wired through the local Expo module `AlatauVisionKit`.

What is already implemented:

- local Swift Expo module
- `VNCoreMLRequest` execution path
- app-side adapter that calls the native module only on iOS
- safe fallback in Expo Go or when the model bundle is missing
- resource-bundle packaging path via `AlatauVisionKitModels.bundle`

What you still need to supply:

- a compiled Core ML object-detection bundle such as `yolo26n.mlmodelc`

Where to place it:

- `modules/my-module/ios/Models/yolo26n.mlmodelc`

How to run the iOS dev build:

```bash
npm run ios:dev
npm run start:dev-client
```

## Android path

The Android detector is wired through the same local Expo module `AlatauVisionKit`.

What is already implemented:

- local Kotlin Expo module
- TensorFlow Lite Task Vision object-detector path
- app-side adapter that calls the native module on Android dev builds
- safe fallback when the TFLite asset is missing

Bundled Android model asset:

- `modules/my-module/android/src/main/assets/models/yolo26n.tflite`

How to run the Android dev build:

```bash
npm run android:dev
npm run start:dev-client
```

Android build note:

- this repo includes a `patch-package` fix for `@react-native/gradle-plugin` that bumps the Foojay resolver convention plugin from `0.5.0` to `1.0.0`, because the React Native 0.83 plugin ships Gradle `9.0.0` and the older resolver version is not compatible with Gradle 9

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

The bundled `tools/yolo_server.py` returns this same response shape, so you can use it as the simulator backend without changing mobile code.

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
