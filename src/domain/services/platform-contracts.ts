import type { Coordinates } from "../models/types";

export interface AuthSession {
  userId: string;
  displayName?: string;
  role: "user" | "volunteer" | "venueOwner" | "moderator";
}

export interface AuthService {
  getSession(): Promise<AuthSession | null>;
  signInAnonymously(): Promise<AuthSession>;
  signOut(): Promise<void>;
}

export interface NotificationService {
  getPermissionStatus(): Promise<"granted" | "denied" | "undetermined">;
  registerForPush(): Promise<{ token?: string; status: "registered" | "skipped" }>;
}

export interface MapProviderService {
  getProviderName(): Promise<"react-native-maps" | "google-maps" | "mapbox">;
  buildExternalNavigationUrl(input: { coordinates: Coordinates; label: string }): Promise<string>;
}

export interface PlatformHealthService {
  getHealth(): Promise<{
    backendConfigured: boolean;
    authConfigured: boolean;
    notificationsConfigured: boolean;
    mapsConfigured: boolean;
    visionOnDeviceConfigured: boolean;
    devBuildConfigured: boolean;
    visionRemoteConfigured: boolean;
  }>;
}
