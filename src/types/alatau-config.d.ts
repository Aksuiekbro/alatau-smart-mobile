declare global {
  interface Window {
    ALATAU_CONFIG?: {
      googleMapsApiKey?: string;
      googleMapsMapId?: string;
      googleMapsCenter?: {
        lat?: number;
        lng?: number;
      };
      googleMapsZoom?: number;
    };
    google?: {
      maps?: {
        importLibrary: (name: string) => Promise<unknown>;
        Map: new (element: HTMLElement, options?: Record<string, unknown>) => unknown;
        Marker: new (options?: Record<string, unknown>) => unknown;
        Polyline: new (options?: Record<string, unknown>) => unknown;
        LatLngBounds: new () => {
          extend: (coordinate: { lat: number; lng: number }) => void;
        };
      };
    };
  }
}

export {};
