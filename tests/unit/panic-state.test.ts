import { act } from "@testing-library/react-native";
import { useAppStore } from "../../src/store/use-app-store";

describe("panic mode state", () => {
  beforeEach(() => {
    act(() => {
      useAppStore.getState().resetForTests();
    });
  });

  it("switches the app into panic emergency state", () => {
    act(() => {
      useAppStore.getState().setPanicMode(true);
    });

    const state = useAppStore.getState();

    expect(state.panicModeActive).toBe(true);
    expect(state.emergencyState.mode).toBe("panic");
    expect(state.emergencyState.instructions.length).toBeGreaterThan(0);
  });
});
