import { services } from "../../src/data/service-registry";
import { useAppStore } from "../../src/store/use-app-store";

describe("demo story smoke", () => {
  beforeEach(() => {
    useAppStore.getState().resetForTests();
  });

  it("supports the wheelchair + sensory-friendly search to route to panic flow", async () => {
    const results = await services.search.searchPlaces("quiet cafe with step-free entrance");
    const matchedResult = results.find((result) => result.place.id === "quiet-cup") ?? results[0];
    const topResult = matchedResult?.place;

    expect(topResult).toBeTruthy();
    expect(results.some((result) => result.place.id === "quiet-cup")).toBe(true);

    const routePlan = await services.routing.getRoutePlan(topResult!.id, "calm");

    expect(routePlan?.safePointIds.length).toBeGreaterThan(0);
    expect(routePlan?.warnings).toBeDefined();

    useAppStore.getState().setActivePlaceId(topResult!.id);
    useAppStore.getState().setPanicMode(true);

    const state = useAppStore.getState();
    expect(state.panicModeActive).toBe(true);
    expect(state.emergencyState.nearestSafeZoneId).toBeTruthy();
  });
});
