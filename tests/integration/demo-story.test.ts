import { services } from "../../src/data/service-registry";
import { useAppStore } from "../../src/store/use-app-store";

describe("demo story smoke", () => {
  beforeEach(() => {
    useAppStore.getState().resetForTests();
  });

  it("supports the wheelchair + sensory-friendly search to route to panic flow", async () => {
    const results = await services.search.searchPlaces("quiet cafe with step-free entrance");
    const topResult = results[0]?.place;

    expect(topResult?.id).toBe("quiet-cup");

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
