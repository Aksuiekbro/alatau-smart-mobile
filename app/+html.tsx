import type { PropsWithChildren } from "react";
import { ScrollViewStyleReset } from "expo-router/html";

const alatauConfigScript = `
window.ALATAU_CONFIG = {
  googleMapsApiKey: "AIzaSyDH8F39X0QsqSt2tmuuGWAg9OCfrkJta9k",
  googleMapsMapId: "",
  googleMapsCenter: {
    lat: 43.238949,
    lng: 76.889709,
  },
  googleMapsZoom: 14,
};
`;

export default function Html({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover"
        />
        <ScrollViewStyleReset />
        <script dangerouslySetInnerHTML={{ __html: alatauConfigScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
