import { View } from "react-native";
import type { CityAlert } from "../../domain/models/types";
import { AppText } from "../primitives/AppText";
import { SectionCard } from "../primitives/SectionCard";
import { StatusPill } from "../primitives/StatusPill";

interface AlertCardProps {
  alert: CityAlert;
}

export const AlertCard = ({ alert }: AlertCardProps) => (
  <SectionCard>
    <View style={{ gap: 8 }}>
      <StatusPill label={alert.severity === "critical" ? "Критично" : alert.severity === "warning" ? "Внимание" : "Инфо"} status={alert.severity === "warning" || alert.severity === "critical" ? "warning" : "info"} />
      <AppText variant="heading">{alert.title}</AppText>
      <AppText variant="body" color="#51605A">
        {alert.description}
      </AppText>
    </View>
  </SectionCard>
);
