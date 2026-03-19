import { useQuery, useQueryClient } from "@tanstack/react-query";
import { View } from "react-native";
import { AppButton } from "../../components/primitives/AppButton";
import { AppText } from "../../components/primitives/AppText";
import { Screen } from "../../components/primitives/Screen";
import { SectionCard } from "../../components/primitives/SectionCard";
import { services } from "../../data/service-registry";
import { IntegrationStatusCard } from "./components/IntegrationStatusCard";
import { formatTrustLabel } from "../../utils/format";

export default function OpsScreen() {
  const queryClient = useQueryClient();
  const { data: hazards = [] } = useQuery({
    queryKey: ["hazards"],
    queryFn: () => services.hazards.listHazards(),
  });

  const moderate = async (id: string, status: "verified" | "rejected") => {
    await services.moderation.moderateHazard(id, status);
    await queryClient.invalidateQueries({ queryKey: ["hazards"] });
  };

  return (
    <Screen>
      <SectionCard>
        <AppText variant="display">Ops / модерация</AppText>
        <AppText variant="body" color="#51605A">
          Проверка временных барьеров и прозрачные trust labels для пользовательского приложения.
        </AppText>
      </SectionCard>

      <IntegrationStatusCard />

      {hazards.map((hazard) => (
        <SectionCard key={hazard.id}>
          <View style={{ gap: 10 }}>
            <AppText variant="heading">{hazard.title}</AppText>
            <AppText variant="body" color="#51605A">
              {hazard.description}
            </AppText>
            <AppText variant="caption" color="#51605A">
              Статус: {hazard.status} · {formatTrustLabel(hazard.trustLabel)}
            </AppText>
            {hazard.status === "pending" ? (
              <View style={{ gap: 10 }}>
                <AppButton label="Подтвердить" onPress={() => moderate(hazard.id, "verified")} />
                <AppButton label="Отклонить" variant="danger" onPress={() => moderate(hazard.id, "rejected")} />
              </View>
            ) : null}
          </View>
        </SectionCard>
      ))}
    </Screen>
  );
}
