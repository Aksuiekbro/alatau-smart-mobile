import * as React from 'react';

import { AlatauVisionKitViewProps } from './AlatauVisionKit.types';

export default function AlatauVisionKitView(props: AlatauVisionKitViewProps) {
  const frameUrl = props.url ?? "about:blank";

  return (
    <div>
      <iframe
        style={{ flex: 1 }}
        src={frameUrl}
        onLoad={() => props.onLoad?.({ nativeEvent: { url: frameUrl } })}
      />
    </div>
  );
}
