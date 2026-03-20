import { useRouter, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useDeferredValue, useEffect, useState } from "react";
import * as Location from "expo-location";
import { TextInput, View } from "react-native";
import { PlaceCard } from "../../components/cards/PlaceCard";
import { AppButton } from "../../components/primitives/AppButton";
import { AppText } from "../../components/primitives/AppText";
import { Screen } from "../../components/primitives/Screen";
import { SectionCard } from "../../components/primitives/SectionCard";
import {
  getGooglePlacesSearchOriginLabel,
  resetGooglePlacesSearchOrigin,
  setGooglePlacesSearchOrigin,
} from "../../data/adapters/google-places";
import { services } from "../../data/service-registry";
import { useAppTheme } from "../../theme";

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string }>();
  const theme = useAppTheme("default");
  const [query, setQuery] = useState(params.q ?? "");
  const deferredQuery = useDeferredValue(query);
  const [locationStatus, setLocationStatus] = useState(getGooglePlacesSearchOriginLabel());
  const [locationVersion, setLocationVersion] = useState(0);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    if (params.q && params.q !== query) {
      setQuery(params.q);
    }
  }, [params.q, query]);

  const { data: results = [], isLoading } = useQuery({
    queryKey: ["search", deferredQuery, locationVersion],
    queryFn: () => services.search.searchPlaces(deferredQuery),
    enabled: deferredQuery.trim().length > 0,
  });

  const useDeviceLocation = async () => {
    setIsLocating(true);

    try {
      const permission = await Location.requestForegroundPermissionsAsync();

      if (!permission.granted) {
        setLocationStatus("геолокация не разрешена, используется базовый центр поиска");
        return;
      }

      const currentPosition = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setGooglePlacesSearchOrigin(
        {
          latitude: currentPosition.coords.latitude,
          longitude: currentPosition.coords.longitude,
        },
        "геолокация устройства",
      );
      setLocationStatus("геолокация устройства");
      setLocationVersion((value) => value + 1);
    } catch (error) {
      setLocationStatus(error instanceof Error ? error.message : "не удалось определить геолокацию");
    } finally {
      setIsLocating(false);
    }
  };

  const resetLocation = () => {
    resetGooglePlacesSearchOrigin();
    setLocationStatus(getGooglePlacesSearchOriginLabel());
    setLocationVersion((value) => value + 1);
  };

  return (
    <Screen>
      <SectionCard>
        <View style={{ gap: 12 }}>
          <AppText variant="title">Поиск мест и маршрутов</AppText>
          <TextInput
            accessibilityLabel="Поисковый запрос"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => router.setParams({ q: query })}
            placeholder="quiet cafe with step-free entrance"
            placeholderTextColor={theme.colors.textMuted}
            style={{
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.md,
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontFamily: theme.fontFamilies.regular,
              color: theme.colors.text,
              backgroundColor: theme.colors.surfaceMuted,
            }}
          />
          <AppButton label="Обновить результаты" onPress={() => router.setParams({ q: query })} />
          <View style={{ gap: 8 }}>
            <AppButton
              label={isLocating ? "Определяем геолокацию…" : "Использовать мою геолокацию"}
              variant="secondary"
              onPress={useDeviceLocation}
              disabled={isLocating}
            />
            <AppButton label="Сбросить центр поиска" variant="ghost" onPress={resetLocation} />
            <AppText variant="caption" color={theme.colors.textMuted}>
              Текущий центр поиска: {locationStatus}
            </AppText>
          </View>
        </View>
      </SectionCard>

      <View style={{ gap: 12 }}>
        <AppText variant="heading">
          {isLoading ? "Подбираем безопасные варианты…" : `Результатов: ${results.length}`}
        </AppText>
        {results.map((result) => (
          <PlaceCard
            key={result.place.id}
            result={result}
            onOpen={() => router.push(`/place/${result.place.id}`)}
            onRoute={() => router.push(`/route/${result.place.id}?mode=calm`)}
          />
        ))}
      </View>
    </Screen>
  );
}
