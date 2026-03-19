import { requireNativeView } from 'expo';
import * as React from 'react';

import { AlatauVisionKitViewProps } from './AlatauVisionKit.types';

const NativeView: React.ComponentType<AlatauVisionKitViewProps> =
  requireNativeView('AlatauVisionKit');

export default function AlatauVisionKitView(props: AlatauVisionKitViewProps) {
  return <NativeView {...props} />;
}
