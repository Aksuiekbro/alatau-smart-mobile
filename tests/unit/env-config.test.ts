import { appEnv, getIntegrationReadiness, getVisionServiceMode } from "../../src/config/env";

describe("env config", () => {
  it("defaults to mock-safe values in local development", () => {
    expect(appEnv.dataMode).toBe("mock");
    expect(appEnv.mapProvider).toBe("react-native-maps");
    expect(getVisionServiceMode()).toBe("mock");

    const health = getIntegrationReadiness();

    expect(health.backendConfigured).toBe(false);
    expect(health.authConfigured).toBe(false);
    expect(health.notificationsConfigured).toBe(false);
    expect(health.visionRemoteConfigured).toBe(false);
  });
});
