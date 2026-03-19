import * as Linking from "expo-linking";
import type { Coordinates } from "../domain/models/types";
import { platformServices } from "../data/platform-registry";

export const openExternalNavigation = async (input: { coordinates: Coordinates; label: string }) => {
  const url = await platformServices.maps.buildExternalNavigationUrl(input);
  await Linking.openURL(url);
};
