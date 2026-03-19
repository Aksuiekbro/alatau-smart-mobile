import { appEnv, getIntegrationReadiness } from "../../config/env";
import type {
  AuthService,
  MapProviderService,
  NotificationService,
  PlatformHealthService,
} from "../../domain/services/platform-contracts";

export const mockAuthService: AuthService = {
  async getSession() {
    return null;
  },
  async signInAnonymously() {
    return {
      userId: "demo-user",
      displayName: "Demo User",
      role: "user",
    };
  },
  async signOut() {
    return;
  },
};

export const mockNotificationService: NotificationService = {
  async getPermissionStatus() {
    return "undetermined";
  },
  async registerForPush() {
    return { status: "skipped" };
  },
};

export const mockMapProviderService: MapProviderService = {
  async getProviderName() {
    return appEnv.mapProvider;
  },
  async buildExternalNavigationUrl({ coordinates, label }) {
    const encodedLabel = encodeURIComponent(label);
    return `https://maps.apple.com/?ll=${coordinates.latitude},${coordinates.longitude}&q=${encodedLabel}`;
  },
};

export const mockPlatformHealthService: PlatformHealthService = {
  async getHealth() {
    return getIntegrationReadiness();
  },
};
