import { registerWebModule, NativeModule } from 'expo';

import type { AlatauVisionKitModuleEvents, NativeVisionDetectionResult, NativeVisionStatus } from './AlatauVisionKit.types';

class AlatauVisionKitModule extends NativeModule<AlatauVisionKitModuleEvents> {
  async getStatusAsync(modelName = 'yolo26n'): Promise<NativeVisionStatus> {
    return {
      isAvailable: false,
      runtime: 'coreml',
      modelName,
      statusNote: 'Core ML runtime is only available in the native iOS build.',
    };
  }
  async detectObjectsAsync(_uri: string, modelName = 'yolo26n'): Promise<NativeVisionDetectionResult> {
    return {
      detections: [],
      sourceLabel: `Core ML (${modelName}) unavailable on web`,
      statusNote: 'Core ML detection is only implemented for iOS native builds.',
    };
  }
};

export default registerWebModule(AlatauVisionKitModule, 'AlatauVisionKit');
