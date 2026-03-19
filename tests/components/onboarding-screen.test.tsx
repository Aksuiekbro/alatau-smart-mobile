import { fireEvent } from "@testing-library/react-native";
import OnboardingScreen from "../../src/features/onboarding/OnboardingScreen";
import { useAppStore } from "../../src/store/use-app-store";
import { renderWithProviders } from "../utils";

describe("OnboardingScreen", () => {
  beforeEach(() => {
    useAppStore.setState({
      ...useAppStore.getState(),
      onboardingCompleted: false,
      userProfile: null,
      hasHydrated: true,
    });
  });

  it("persists the selected profile when finished", () => {
    const screen = renderWithProviders(<OnboardingScreen />);

    fireEvent.press(screen.getByText("Продолжить"));
    fireEvent.press(screen.getByText("Начать пользоваться"));

    expect(useAppStore.getState().onboardingCompleted).toBe(true);
    expect(useAppStore.getState().userProfile?.selectedTags).toContain("wheelchair");
    expect(useAppStore.getState().userProfile?.selectedTags).toContain("sensoryFriendly");
  });
});
