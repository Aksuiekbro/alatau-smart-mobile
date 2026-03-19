import { appEnv, getIntegrationReadiness } from "../../config/env";
import type {
  AuthService,
  MapProviderService,
  NotificationService,
  PlatformHealthService,
} from "../../domain/services/platform-contracts";

const fail = (serviceName: string): never => {
  throw new Error(
    `${serviceName} is enabled for remote integration but has no implementation yet. ` +
      `Add the adapter in src/data/platform/remote-platform-services.ts.`,
  );
};

export const remoteAuthService: AuthService = {
  async getSession() {
    return fail("AuthService");
  },
  async signInAnonymously() {
    return fail("AuthService");
  },
  async signOut() {
    return fail("AuthService");
  },
};

export const remoteNotificationService: NotificationService = {
  async getPermissionStatus() {
    return fail("NotificationService");
  },
  async registerForPush() {
    return fail("NotificationService");
  },
};

export const remoteMapProviderService: MapProviderService = {
  async getProviderName() {
    return appEnv.mapProvider;
  },
  async buildExternalNavigationUrl() {
    return fail("MapProviderService");
  },
};

export const remotePlatformHealthService: PlatformHealthService = {
  async getHealth() {
    return getIntegrationReadiness();
  },
};
