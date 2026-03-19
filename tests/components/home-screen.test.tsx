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
    expect(screen.getByText("Помощь волонтера")).toBeTruthy();
    expect(screen.getByText("Vision Assist для незрячих")).toBeTruthy();
    expect(screen.getByText("Экстренный режим")).toBeTruthy();
  });
});
