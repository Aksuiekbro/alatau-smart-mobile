import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { View } from "react-native";
import { AppButton } from "../../components/primitives/AppButton";
import { AppText } from "../../components/primitives/AppText";
import { Screen } from "../../components/primitives/Screen";
import { SectionCard } from "../../components/primitives/SectionCard";
import { mockPlacesService } from "../../data/mock/services";
import { useAppStore } from "../../store/use-app-store";

export default function SavedRoutesScreen() {
  const router = useRouter();
  const savedRoutes = useAppStore((state) => state.savedRoutes);

  const { data: places = [] } = useQuery({
    queryKey: ["places"],
    queryFn: () => mockPlacesService.listPlaces(),
  });

  return (
    <Screen>
      <SectionCard>
        <AppText variant="display">Сохраненные маршруты</AppText>
        <AppText variant="body" color="#51605A">
          Повторяющиеся маршруты с учетом режима, профиля и быстрым повторным открытием.
        </AppText>
      </SectionCard>

      {savedRoutes.map((savedRoute) => {
        const place = places.find((item) => item.id === savedRoute.destinationPlaceId);

        return (
          <SectionCard key={savedRoute.id}>
            <View style={{ gap: 10 }}>
              <AppText variant="heading">{savedRoute.label}</AppText>
              <AppText variant="caption" color="#51605A">
                {place?.name ?? savedRoute.destinationPlaceId} · режим {savedRoute.mode}
              </AppText>
              <AppButton label="Открыть снова" onPress={() => router.push(`/route/${savedRoute.destinationPlaceId}?mode=${savedRoute.mode}`)} />
            </View>
          </SectionCard>
        );
      })}
    </Screen>
  );
}
