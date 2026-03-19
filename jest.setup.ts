jest.mock("react-native-reanimated", () => require("react-native-reanimated/mock"));
jest.mock("expo-font", () => ({
  useFonts: () => [true],
}));
jest.mock("expo-splash-screen", () => ({
  preventAutoHideAsync: jest.fn(),
  hideAsync: jest.fn(),
}));
jest.mock("expo-speech", () => ({
  speak: jest.fn(),
}));
jest.mock("expo-image-picker", () => ({
  requestCameraPermissionsAsync: jest.fn(async () => ({ granted: true })),
  launchCameraAsync: jest.fn(async () => ({ canceled: true, assets: [] })),
}));
jest.mock("react-native-maps", () => {
  const React = require("react");
  const { View } = require("react-native");
  const MockMap = ({ children }: { children?: React.ReactNode }) => React.createElement(View, null, children);

  return {
    __esModule: true,
    default: MockMap,
    Marker: MockMap,
    Polyline: MockMap,
  };
});
jest.mock(
  "@react-native-async-storage/async-storage",
  () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("react-native-safe-area-context", () => {
  const React = require("react");
  const { View } = require("react-native");

  return {
    SafeAreaProvider: ({ children }: { children?: React.ReactNode }) => React.createElement(View, null, children),
    SafeAreaView: ({ children }: { children?: React.ReactNode }) => React.createElement(View, null, children),
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  };
});
jest.mock("expo-router", () => ({
  Stack: Object.assign(({ children }: { children?: React.ReactNode }) => children ?? null, {
    Screen: () => null,
  }),
  Tabs: Object.assign(({ children }: { children?: React.ReactNode }) => children ?? null, {
    Screen: () => null,
  }),
  Redirect: () => null,
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    setParams: jest.fn(),
  }),
  useLocalSearchParams: () => ({}),
  usePathname: () => "/",
}));

require("./src/i18n");

const originalInfo = console.info;

jest.spyOn(console, "info").mockImplementation((...args) => {
  if (String(args[0]).includes("Locize")) {
    return;
  }

  originalInfo(...args);
});
