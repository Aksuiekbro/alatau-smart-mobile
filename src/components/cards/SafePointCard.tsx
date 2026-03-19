import { View } from "react-native";
import type { SafePoint } from "../../domain/models/types";
import { formatDistance } from "../../utils/format";
import { AppButton } from "../primitives/AppButton";
import { AppText } from "../primitives/AppText";
import { SectionCard } from "../primitives/SectionCard";
import { StatusPill } from "../primitives/StatusPill";

interface SafePointCardProps {
  safePoint: SafePoint;
  onRoute?: () => void;
  onExternalNavigate?: () => void;
}

export const SafePointCard = ({ safePoint, onRoute, onExternalNavigate }: SafePointCardProps) => (
  <SectionCard>
    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
      <View style={{ flex: 1, gap: 6 }}>
        <AppText variant="heading">{safePoint.name}</AppText>
        <AppText variant="body" color="#51605A">
          {safePoint.notes}
        </AppText>
      </View>
      <AppText variant="label">{formatDistance(safePoint.distanceMeters)}</AppText>
    </View>

    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      <StatusPill label={safePoint.isOpen ? "Доступно сейчас" : "Временно закрыто"} status={safePoint.isOpen ? "success" : "warning"} />
      <StatusPill label={safePoint.type} />
    </View>

    <AppText variant="caption" color="#51605A">
      {safePoint.routeHint}
    </AppText>

    {onRoute ? <AppButton label="Построить путь" onPress={onRoute} /> : null}
    {onExternalNavigate ? <AppButton label="Открыть во внешней карте" variant="ghost" onPress={onExternalNavigate} /> : null}
  </SectionCard>
);
