import { appEnv } from "../config/env";

const GOOGLE_MAPS_SCRIPT_ID = "alatau-google-maps-js";

let googleMapsLoadPromise: Promise<void> | null = null;

const createGoogleMapsScript = () => {
  const script = document.createElement("script");
  const params = new URLSearchParams({
    key: appEnv.googleMapsApiKey,
    loading: "async",
    libraries: "places",
    v: "weekly",
  });

  script.id = GOOGLE_MAPS_SCRIPT_ID;
  script.src = `https://maps.googleapis.com/maps/api/js?${params.toString()}`;
  script.async = true;
  script.defer = true;

  return script;
};

export const loadGoogleMapsWeb = async () => {
  if (typeof window === "undefined" || typeof document === "undefined" || !appEnv.googleMapsApiKey) {
    return null;
  }

  if (window.google?.maps?.importLibrary) {
    await Promise.all([window.google.maps.importLibrary("maps"), window.google.maps.importLibrary("places")]);
    return window.google;
  }

  if (!googleMapsLoadPromise) {
    googleMapsLoadPromise = new Promise<void>((resolve, reject) => {
      const existingScript = document.getElementById(GOOGLE_MAPS_SCRIPT_ID) as HTMLScriptElement | null;

      if (existingScript) {
        existingScript.addEventListener("load", () => resolve(), { once: true });
        existingScript.addEventListener("error", () => reject(new Error("Google Maps JS failed to load.")), {
          once: true,
        });
        return;
      }

      const script = createGoogleMapsScript();

      script.addEventListener("load", () => resolve(), { once: true });
      script.addEventListener("error", () => reject(new Error("Google Maps JS failed to load.")), { once: true });

      document.head.appendChild(script);
    });
  }

  await googleMapsLoadPromise;
  await Promise.all([window.google?.maps?.importLibrary("maps"), window.google?.maps?.importLibrary("places")]);

  return window.google ?? null;
};
