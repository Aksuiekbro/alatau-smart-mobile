import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { SafePointCard } from "../../components/cards/SafePointCard";
import { AppText } from "../../components/primitives/AppText";
import { MapPreview } from "../../components/primitives/MapPreview";
import { Screen } from "../../components/primitives/Screen";
import { SectionCard } from "../../components/primitives/SectionCard";
import { mockPlacesService } from "../../data/mock/services";

const safePointRouteTargets: Record<string, string> = {
  "atrium-rest": "quiet-cup",
  "indoor-link": "green-pharmacy",
  "volunteer-desk": "transit-anchor",
  "medical-bay": "health-point",
  "help-desk": "transit-anchor",
};

export default function SafePointsScreen() {
  const router = useRouter();
  const { data: safePoints = [] } = useQuery({
    queryKey: ["safe-points"],
    queryFn: () => mockPlacesService.listSafePoints(),
  });

  return (
    <Screen>
      <SectionCard>
        <AppText variant="display">Безопасные точки</AppText>
        <AppText variant="body" color="#51605A">
          Места, где можно остановиться, успокоиться, дождаться помощи или переждать перегрузку.
        </AppText>
        <MapPreview
          markers={safePoints.map((safePoint) => ({
            id: safePoint.id,
            title: safePoint.name,
            coordinate: safePoint.coordinates,
          }))}
        />
      </SectionCard>

      {safePoints.map((safePoint) => (
        <SafePointCard
          key={safePoint.id}
          safePoint={safePoint}
          onRoute={() => router.push(`/route/${safePointRouteTargets[safePoint.id] ?? "green-pharmacy"}?mode=calm`)}
        />
      ))}
    </Screen>
  );
}
