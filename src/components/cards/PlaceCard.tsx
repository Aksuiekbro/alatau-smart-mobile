import { Pressable, View } from "react-native";
import type { RankedPlaceResult } from "../../domain/models/types";
import { formatDistance, formatEta, formatTrustLabel, getTrustTone } from "../../utils/format";
import { SectionCard } from "../primitives/SectionCard";
import { AppText } from "../primitives/AppText";
import { StatusPill } from "../primitives/StatusPill";
import { AppButton } from "../primitives/AppButton";

interface PlaceCardProps {
  result: RankedPlaceResult;
  onOpen: () => void;
  onRoute: () => void;
}

export const PlaceCard = ({ result, onOpen, onRoute }: PlaceCardProps) => {
  const { place, reasons } = result;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Открыть ${place.name}`} onPress={onOpen}>
      <SectionCard>
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
          <View style={{ flex: 1, gap: 6 }}>
            <AppText variant="heading">{place.name}</AppText>
            <AppText variant="body" color="#51605A">
              {place.description}
            </AppText>
          </View>
          <View style={{ alignItems: "flex-end", gap: 6 }}>
            <AppText variant="label">{formatDistance(place.distanceMeters)}</AppText>
            <AppText variant="caption" color="#51605A">
              {formatEta(place.etaMinutes)}
            </AppText>
          </View>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <StatusPill label={formatTrustLabel(place.trustLabel)} status={getTrustTone(place.trustLabel)} />
          {place.accessibility.stepFreeEntrance ? <StatusPill label="Без ступеней" status="success" /> : null}
          {place.accessibility.elevator ? <StatusPill label="Лифт" status="success" /> : null}
          {place.accessibility.quietZone ? <StatusPill label="Тихая зона" status="info" /> : null}
        </View>

        {reasons.length > 0 ? (
          <View style={{ gap: 4 }}>
            {reasons.slice(0, 3).map((reason) => (
              <AppText key={reason} variant="caption" color="#51605A">
                • {reason}
              </AppText>
            ))}
          </View>
        ) : null}

        <View style={{ gap: 10 }}>
          <AppButton label="Открыть место" variant="secondary" onPress={onOpen} />
          <AppButton label="Быстро открыть маршрут" onPress={onRoute} />
        </View>
      </SectionCard>
    </Pressable>
  );
};
