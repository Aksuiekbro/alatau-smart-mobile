import HomeScreen from "../../src/features/home/HomeScreen";
import { useAppStore } from "../../src/store/use-app-store";
import { renderWithProviders } from "../utils";

describe("HomeScreen", () => {
  beforeEach(() => {
    useAppStore.getState().resetForTests();
  });

  it("shows key quick actions for support and emergency", async () => {
    const screen = renderWithProviders(<HomeScreen />);

    expect(await screen.findByText("Спокойная навигация")).toBeTruthy();
    expect(await screen.findByText("Помощь волонтера")).toBeTruthy();
    expect(await screen.findByText("Vision Assist для незрячих")).toBeTruthy();
    expect(await screen.findByText("Экстренный режим")).toBeTruthy();
    expect(await screen.findByText("Atrium Quiet Rest")).toBeTruthy();
  });
});
