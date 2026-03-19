import { useRouter, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useDeferredValue, useEffect, useState } from "react";
import { TextInput, View } from "react-native";
import { PlaceCard } from "../../components/cards/PlaceCard";
import { AppButton } from "../../components/primitives/AppButton";
import { AppText } from "../../components/primitives/AppText";
import { Screen } from "../../components/primitives/Screen";
import { SectionCard } from "../../components/primitives/SectionCard";
import { mockSearchService } from "../../data/mock/services";
import { useAppTheme } from "../../theme";

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string }>();
  const theme = useAppTheme("default");
  const [query, setQuery] = useState(params.q ?? "");
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    if (params.q && params.q !== query) {
      setQuery(params.q);
    }
  }, [params.q, query]);

  const { data: results = [], isLoading } = useQuery({
    queryKey: ["search", deferredQuery],
    queryFn: () => mockSearchService.searchPlaces(deferredQuery),
    enabled: deferredQuery.trim().length > 0,
  });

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
