import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "ee.highway.sillad",
  appName: "Sillad",
  // Vite build output — `npm run build` then `npx cap sync`
  webDir: "dist",
  server: {
    androidScheme: "https",
  },
  plugins: {
    Geolocation: {},
  },
};

export default config;
