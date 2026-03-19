import { appEnv, getIntegrationReadiness, getVisionServiceMode } from "../../src/config/env";

describe("env config", () => {
  it("defaults to mock-safe values in local development", () => {
    expect(appEnv.dataMode).toBe("mock");
    expect(appEnv.mapProvider).toBe("react-native-maps");
    expect(getVisionServiceMode()).toBe("mock");
    expect(appEnv.visionDetectionMode).toBe("demo");
    expect(appEnv.visionNarrationMode).toBe("local-template");
    expect(appEnv.onDeviceVisionRuntime).toBe("mock-native");

    const health = getIntegrationReadiness();

    expect(health.backendConfigured).toBe(false);
    expect(health.authConfigured).toBe(false);
    expect(health.notificationsConfigured).toBe(false);
    expect(health.devBuildConfigured).toBe(false);
    expect(health.visionOnDeviceConfigured).toBe(false);
    expect(health.visionRemoteConfigured).toBe(false);
  });
});
