import { appEnv, getIntegrationReadiness, getVisionServiceMode } from "../../src/config/env";

describe("env config", () => {
  it("defaults to mock-safe values in local development", () => {
    expect(appEnv.dataMode).toBe("mock");
    expect(appEnv.mapProvider).toBe("google-maps");
    expect(appEnv.googleMapsApiKey).toBe("AIzaSyDH8F39X0QsqSt2tmuuGWAg9OCfrkJta9k");
    expect(appEnv.googleMapsCenter).toEqual({ lat: 43.238949, lng: 76.889709 });
    expect(appEnv.googleMapsZoom).toBe(14);
    expect(getVisionServiceMode()).toBe("mock");
    expect(appEnv.visionDetectionMode).toBe("demo");
    expect(appEnv.visionNarrationMode).toBe("local-template");
    expect(appEnv.onDeviceVisionRuntime).toBe("mock-native");

    const health = getIntegrationReadiness();

    expect(health.backendConfigured).toBe(false);
    expect(health.authConfigured).toBe(false);
    expect(health.notificationsConfigured).toBe(false);
    expect(health.mapsConfigured).toBe(true);
    expect(health.devBuildConfigured).toBe(false);
    expect(health.visionOnDeviceConfigured).toBe(false);
    expect(health.visionRemoteConfigured).toBe(false);
  });
});
