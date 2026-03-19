import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { defaultUserProfile, seedCityAlerts, seedHazards, seedPlaces, seedSafePoints, seedSavedRoutes, seedSupportRequests } from "../data/mock/seed";
import type {
  EmergencyModeType,
  EmergencyState,
  HazardReport,
  HazardStatus,
  Place,
  SafePoint,
  SavedRoute,
  SupportChannel,
  UserProfile,
  VolunteerSupportRequest,
} from "../domain/models/types";

interface AppState {
  hasHydrated: boolean;
  onboardingCompleted: boolean;
  userProfile: UserProfile | null;
  places: Place[];
  safePoints: SafePoint[];
  hazards: HazardReport[];
  savedRoutes: SavedRoute[];
  supportRequests: VolunteerSupportRequest[];
  cityAlerts: typeof seedCityAlerts;
  panicModeActive: boolean;
  emergencyState: EmergencyState;
  activePlaceId?: string;
  completeOnboarding: (profile: UserProfile) => void;
  setPanicMode: (active: boolean) => void;
  activateEmergency: (mode?: EmergencyModeType) => void;
  clearEmergency: () => void;
  setActivePlaceId: (placeId?: string) => void;
  submitHazardReport: (input: Omit<HazardReport, "id" | "reportedAt" | "status" | "trustLabel">) => HazardReport;
  moderateHazard: (id: string, status: Exclude<HazardStatus, "pending">) => HazardReport | undefined;
  saveRoute: (savedRoute: SavedRoute) => void;
  requestSupport: (channel: SupportChannel, message: string) => VolunteerSupportRequest;
  markHydrated: () => void;
  resetForTests: () => void;
}

export const createInitialState = () => ({
  hasHydrated: false,
  onboardingCompleted: false,
  userProfile: null as UserProfile | null,
  places: seedPlaces,
  safePoints: seedSafePoints,
  hazards: seedHazards,
  savedRoutes: seedSavedRoutes,
  supportRequests: seedSupportRequests,
  cityAlerts: seedCityAlerts,
  panicModeActive: false,
  emergencyState: {
    mode: "inactive" as EmergencyModeType,
    isActive: false,
    nearestSafeZoneId: "atrium-rest",
    instructions: [],
  },
  activePlaceId: undefined as string | undefined,
});

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...createInitialState(),
      completeOnboarding: (profile) =>
        set({
          onboardingCompleted: true,
          userProfile: profile,
        }),
      setPanicMode: (active) =>
        set({
          panicModeActive: active,
          emergencyState: active
            ? {
                mode: "panic",
                isActive: true,
                nearestSafeZoneId: "atrium-rest",
                instructions: [
                  "Сделайте короткую паузу и сфокусируйтесь только на следующем шаге.",
                  "Идите к ближайшей безопасной точке или запросите помощь текстом.",
                ],
              }
            : get().emergencyState.mode === "panic"
              ? {
                  mode: "inactive",
                  isActive: false,
                  nearestSafeZoneId: undefined,
                  instructions: [],
                }
              : get().emergencyState,
        }),
      activateEmergency: (mode = "earthquake") =>
        set({
          emergencyState: {
            mode,
            isActive: true,
            nearestSafeZoneId: "help-desk",
            instructions: [
              "Снизьте нагрузку: двигайтесь к ближайшей безопасной зоне.",
              "Используйте только крупные действия на экране и избегайте загруженных участков.",
            ],
          },
        }),
      clearEmergency: () =>
        set({
          emergencyState: {
            mode: "inactive",
            isActive: false,
            nearestSafeZoneId: undefined,
            instructions: [],
          },
        }),
      setActivePlaceId: (placeId) => set({ activePlaceId: placeId }),
      submitHazardReport: (input) => {
        const hazard: HazardReport = {
          ...input,
          id: `hazard-${Date.now()}`,
          status: "pending",
          reportedAt: new Date().toISOString(),
          trustLabel: {
            status: "pendingModeration",
            source: "moderator",
            updatedAt: new Date().toISOString(),
            note: "Ожидает модерации",
          },
        };

        set((state) => ({
          hazards: [hazard, ...state.hazards],
        }));

        return hazard;
      },
      moderateHazard: (id, status) => {
        let updatedHazard: HazardReport | undefined;

        set((state) => ({
          hazards: state.hazards.map((hazard) => {
            if (hazard.id !== id) {
              return hazard;
            }

            updatedHazard = {
              ...hazard,
              status,
              trustLabel:
                status === "verified"
                  ? {
                      status: "verifiedByCommunity",
                      source: "moderator",
                      updatedAt: new Date().toISOString(),
                      note: "Подтверждено модератором",
                    }
                  : {
                      status: "outdated",
                      source: "moderator",
                      updatedAt: new Date().toISOString(),
                      note: "Отклонено модератором",
                    },
            };

            return updatedHazard;
          }),
        }));

        return updatedHazard;
      },
      saveRoute: (savedRoute) =>
        set((state) => ({
          savedRoutes: [savedRoute, ...state.savedRoutes.filter((route) => route.id !== savedRoute.id)],
        })),
      requestSupport: (channel, message) => {
        const request: VolunteerSupportRequest = {
          id: `support-${Date.now()}`,
          channel,
          message,
          status: "open",
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          supportRequests: [request, ...state.supportRequests],
        }));

        return request;
      },
      markHydrated: () => set({ hasHydrated: true }),
      resetForTests: () =>
        set({
          ...createInitialState(),
          userProfile: defaultUserProfile,
          onboardingCompleted: true,
          hasHydrated: true,
        }),
    }),
    {
      name: "alatau-smart-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        onboardingCompleted: state.onboardingCompleted,
        userProfile: state.userProfile,
        hazards: state.hazards,
        savedRoutes: state.savedRoutes,
        supportRequests: state.supportRequests,
      }),
      onRehydrateStorage: () => (state) => {
        state?.markHydrated();
      },
    },
  ),
);
