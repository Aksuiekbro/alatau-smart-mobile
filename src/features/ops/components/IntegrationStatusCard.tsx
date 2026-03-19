import { useQuery } from "@tanstack/react-query";
import { View } from "react-native";
import { appEnv } from "../../../config/env";
import { platformServices } from "../../../data/platform-registry";
import { services } from "../../../data/service-registry";
import { AppText } from "../../../components/primitives/AppText";
import { SectionCard } from "../../../components/primitives/SectionCard";
import { StatusPill } from "../../../components/primitives/StatusPill";

const rows = (health: Awaited<ReturnType<typeof platformServices.health.getHealth>>) => [
  {
    label: "Backend API",
    ready: health.backendConfigured,
    detail: appEnv.backendBaseUrl || "not configured",
  },
  { label: "Auth", ready: health.authConfigured, detail: appEnv.authEnabled ? "enabled" : "disabled" },
  {
    label: "Notifications",
    ready: health.notificationsConfigured,
    detail: appEnv.notificationsEnabled ? "enabled" : "disabled",
  },
  { label: "Maps", ready: health.mapsConfigured, detail: appEnv.mapProvider },
  {
    label: "Vision remote",
    ready: health.visionRemoteConfigured,
    detail:
      appEnv.visionPipelineMode === "backend-proxy"
        ? appEnv.visionProxyUrl || appEnv.backendBaseUrl || "proxy not configured"
        : appEnv.visionPipelineMode === "yolo-alem-direct"
          ? appEnv.yoloApiUrl || "YOLO URL not configured"
          : appEnv.visionPipelineMode === "alem-demo-llm"
            ? appEnv.alemApiUrl
            : "mock",
  },
];

export const IntegrationStatusCard = () => {
  const { data: health } = useQuery({
    queryKey: ["platform-health"],
    queryFn: () => platformServices.health.getHealth(),
  });

  if (!health) {
    return null;
  }

  return (
    <SectionCard>
      <View style={{ gap: 12 }}>
        <AppText variant="heading">Integration readiness</AppText>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <StatusPill label={`Data mode: ${services.mode}`} status={services.mode === "remote" ? "warning" : "info"} />
          <StatusPill label={`Vision mode: ${services.visionMode}`} status={services.visionMode === "remote" ? "success" : "info"} />
          <StatusPill label={`Map provider: ${appEnv.mapProvider}`} status="info" />
        </View>
        {rows(health).map((row) => (
          <View
            key={row.label}
            style={{ flexDirection: "row", justifyContent: "space-between", gap: 12, alignItems: "center" }}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="body">{row.label}</AppText>
              <AppText variant="caption" color="#51605A">
                {row.detail}
              </AppText>
            </View>
            <StatusPill label={row.ready ? "Ready" : "Stub"} status={row.ready ? "success" : "warning"} />
          </View>
        ))}
      </View>
    </SectionCard>
  );
};
