import { NativeModule, requireOptionalNativeModule } from 'expo';

import { AlatauVisionKitModuleEvents, NativeVisionDetectionResult, NativeVisionStatus } from './AlatauVisionKit.types';

declare class AlatauVisionKitModule extends NativeModule<AlatauVisionKitModuleEvents> {
  getStatusAsync(modelName?: string): Promise<NativeVisionStatus>;
  detectObjectsAsync(uri: string, modelName?: string): Promise<NativeVisionDetectionResult>;
}

export default requireOptionalNativeModule<AlatauVisionKitModule>('AlatauVisionKit');
