import { useEffect, useRef, useState } from "react";
import type { Coordinates } from "../../domain/models/types";
import { appEnv } from "../../config/env";
import { useAppTheme, type ScreenTone } from "../../theme";
import { loadGoogleMapsWeb } from "../../utils/google-maps-web";

interface PreviewMarker {
  id: string;
  title: string;
  description?: string;
  coordinate: Coordinates;
}

interface MapPreviewProps {
  markers: PreviewMarker[];
  polyline?: Coordinates[];
  tone?: ScreenTone;
  height?: number;
}

type LoadState = "idle" | "ready" | "error";

const renderFallbackText = (markers: PreviewMarker[]) => markers.map((marker) => marker.title).join(" · ");

export const MapPreview = ({ markers, polyline, tone = "default", height = 180 }: MapPreviewProps) => {
  const theme = useAppTheme(tone);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("idle");

  useEffect(() => {
    if (markers.length === 0 || !containerRef.current || !appEnv.googleMapsApiKey) {
      return;
    }

    let active = true;

    const renderMap = async () => {
      try {
        const google = await loadGoogleMapsWeb();

        if (!active || !google?.maps || !containerRef.current) {
          return;
        }

        const maps = google.maps;
        const map = new maps.Map(containerRef.current, {
          center:
            markers[0]
              ? { lat: markers[0].coordinate.latitude, lng: markers[0].coordinate.longitude }
              : appEnv.googleMapsCenter,
          zoom: appEnv.googleMapsZoom,
          mapId: appEnv.googleMapsMapId || undefined,
          disableDefaultUI: true,
          clickableIcons: false,
          gestureHandling: "none",
          keyboardShortcuts: false,
        });

        const bounds = new maps.LatLngBounds();

        markers.forEach((marker) => {
          const position = {
            lat: marker.coordinate.latitude,
            lng: marker.coordinate.longitude,
          };

          bounds.extend(position);
          new maps.Marker({
            map,
            position,
            title: marker.title,
          });
        });

        if (polyline && polyline.length > 1) {
          polyline.forEach((point) => {
            bounds.extend({ lat: point.latitude, lng: point.longitude });
          });

          new maps.Polyline({
            map,
            path: polyline.map((point) => ({ lat: point.latitude, lng: point.longitude })),
            strokeColor: theme.colors.primary,
            strokeOpacity: 1,
            strokeWeight: 5,
          });
        }

        if (markers.length > 1 || (polyline && polyline.length > 1)) {
          (map as { fitBounds?: (bounds: unknown, padding?: number) => void }).fitBounds?.(bounds, 32);
        }

        setLoadState("ready");
      } catch {
        if (active) {
          setLoadState("error");
        }
      }
    };

    setLoadState("idle");
    void renderMap();

    return () => {
      active = false;
    };
  }, [height, markers, polyline, theme.colors.primary]);

  if (markers.length === 0) {
    return null;
  }

  if (!appEnv.googleMapsApiKey || loadState === "error") {
    return (
      <div
        style={{
          height,
          borderRadius: theme.radii.lg,
          border: `1px solid ${theme.colors.border}`,
          backgroundColor: theme.colors.surfaceMuted,
          padding: 16,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 6,
        }}
      >
        <div style={{ color: theme.colors.text, fontWeight: 600 }}>Карта-превью</div>
        <div style={{ color: theme.colors.textMuted, fontSize: 12 }}>{renderFallbackText(markers)}</div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "relative",
        height,
        borderRadius: theme.radii.lg,
        overflow: "hidden",
        backgroundColor: theme.colors.surfaceMuted,
        border: `1px solid ${theme.colors.border}`,
      }}
    >
      <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
      {loadState !== "ready" ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: theme.colors.textMuted,
            fontSize: 12,
            backgroundColor: "rgba(255, 255, 255, 0.7)",
          }}
        >
          Loading Google Maps…
        </div>
      ) : null}
    </div>
  );
};
