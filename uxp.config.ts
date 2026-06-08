import { version } from "./package.json";

const id = "com.premierpanel.scriptviewer";
const name = "Script Viewer";

const extraPrefs = {
  hotReloadPort: 8080,
  webviewUi: true,
  webviewReloadPort: 8082,
  copyZipAssets: ["public-zip/*"],
  uniqueIds: true,
};

const manifest = {
  id,
  name,
  version,
  main: "index.html",
  manifestVersion: 5,
  host: [
    {
      app: "premierepro",
      minVersion: "25.6.0",
    },
  ],
  entrypoints: [
    {
      type: "panel",
      id: `${id}.panel`,
      label: { default: "Script Viewer" },
      minimumSize: { width: 230, height: 200 },
      maximumSize: { width: 2000, height: 2000 },
      preferredDockedSize: { width: 350, height: 500 },
      preferredFloatingSize: { width: 450, height: 600 },
      icons: [
        {
          width: 23,
          height: 23,
          path: "icons/dark.png",
          scale: [1, 2],
          theme: ["darkest", "dark", "medium"],
        },
        {
          width: 23,
          height: 23,
          path: "icons/light.png",
          scale: [1, 2],
          theme: ["lightest", "light"],
        },
      ],
    },
  ],
  featureFlags: {
    enableAlerts: true,
  },
  requiredPermissions: {
    localFileSystem: "fullAccess",
    network: {
      domains: [
        `ws://localhost:${extraPrefs.hotReloadPort}`,
      ],
    },
    clipboard: "readAndWrite",
    webview: {
      allow: "yes",
      allowLocalRendering: "yes",
      domains: "all",
      enableMessageBridge: "localAndRemote",
    },
    allowCodeGenerationFromStrings: true,
  },
  icons: [
    {
      width: 48,
      height: 48,
      path: "icons/plugin-icon.png",
      scale: [1, 2],
      theme: ["darkest", "dark", "medium", "lightest", "light", "all"],
      species: ["pluginList"],
    },
  ],
};

export const config = {
  manifest,
  ...extraPrefs,
};
