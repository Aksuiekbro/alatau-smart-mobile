import { Platform, StyleSheet, View } from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import type { Coordinates } from "../../domain/models/types";
import { useAppTheme, type ScreenTone } from "../../theme";
import { AppText } from "./AppText";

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

export const MapPreview = ({ markers, polyline, tone = "default", height = 180 }: MapPreviewProps) => {
  const theme = useAppTheme(tone);

  if (markers.length === 0) {
    return null;
  }

  const anchor = markers[0].coordinate;

  if (Platform.OS === "web") {
    return (
      <View
        style={[
          styles.fallback,
          {
            height,
            borderRadius: theme.radii.lg,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.surfaceMuted,
          },
        ]}
      >
        <AppText variant="label" tone={tone}>
          Карта-превью
        </AppText>
        <AppText variant="caption" tone={tone} color={theme.colors.textMuted}>
          {markers.map((marker) => marker.title).join(" · ")}
        </AppText>
      </View>
    );
  }

  return (
    <MapView
      pointerEvents="none"
      style={{ height, borderRadius: theme.radii.lg }}
      initialRegion={{
        latitude: anchor.latitude,
        longitude: anchor.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }}
    >
      {markers.map((marker) => (
        <Marker
          key={marker.id}
          coordinate={marker.coordinate}
          title={marker.title}
          description={marker.description}
        />
      ))}
      {polyline && polyline.length > 1 ? (
        <Polyline coordinates={polyline} strokeColor={theme.colors.primary} strokeWidth={5} />
      ) : null}
    </MapView>
  );
};

const styles = StyleSheet.create({
  fallback: {
    borderWidth: 1,
    padding: 16,
    justifyContent: "center",
    gap: 6,
  },
});
