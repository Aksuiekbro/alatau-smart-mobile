import { appEnv } from "../config/env";
import {
  mockAuthService,
  mockMapProviderService,
  mockNotificationService,
  mockPlatformHealthService,
} from "./platform/mock-platform-services";
import {
  remoteAuthService,
  remoteMapProviderService,
  remoteNotificationService,
  remotePlatformHealthService,
} from "./platform/remote-platform-services";

const mode = appEnv.dataMode;

export const platformServices = {
  mode,
  auth: mode === "remote" ? remoteAuthService : mockAuthService,
  notifications: mode === "remote" ? remoteNotificationService : mockNotificationService,
  maps: mode === "remote" ? remoteMapProviderService : mockMapProviderService,
  health: mode === "remote" ? remotePlatformHealthService : mockPlatformHealthService,
};
