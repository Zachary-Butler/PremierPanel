import { uxp } from "../globals";

export const notify = async (message: string) => {
  const dialog = document.createElement("dialog");
  dialog.innerHTML = `<p>${message}</p><button id="ok">OK</button>`;
  document.body.appendChild(dialog);
  //@ts-ignore
  const result = await dialog.uxpShowModal({
    title: "Script Viewer",
    resize: "none",
    size: { width: 300, height: 100 },
  });
  dialog.remove();
};

export const getUXPInfo = async () => {
  return {
    version: uxp.versions.uxp as string,
    hostName: uxp.host.name.toLowerCase() as string,
    hostVersion: uxp.host.version as string,
  };
};

const colorTable: Record<string, Record<string, string>> = {
  dark: {
    "--uxp-host-background-color": "#323232",
    "--uxp-host-text-color": "#e0e0e0",
    "--uxp-host-border-color": "#3a3a3a",
    "--uxp-host-link-text-color": "#4a9eff",
    "--uxp-host-widget-hover-background-color": "#4a4a4a",
    "--uxp-host-widget-hover-text-color": "#ffffff",
    "--uxp-host-widget-hover-border-color": "#555555",
    "--uxp-host-text-color-secondary": "#999999",
    "--uxp-host-link-hover-text-color": "#6ab4ff",
    "--uxp-host-label-text-color": "#cccccc",
  },
  darkest: {
    "--uxp-host-background-color": "#1e1e1e",
    "--uxp-host-text-color": "#e0e0e0",
    "--uxp-host-border-color": "#2a2a2a",
    "--uxp-host-link-text-color": "#4a9eff",
    "--uxp-host-widget-hover-background-color": "#3a3a3a",
    "--uxp-host-widget-hover-text-color": "#ffffff",
    "--uxp-host-widget-hover-border-color": "#444444",
    "--uxp-host-text-color-secondary": "#888888",
    "--uxp-host-link-hover-text-color": "#6ab4ff",
    "--uxp-host-label-text-color": "#bbbbbb",
  },
  light: {
    "--uxp-host-background-color": "#e8e8e8",
    "--uxp-host-text-color": "#2c2c2c",
    "--uxp-host-border-color": "#cccccc",
    "--uxp-host-link-text-color": "#0066cc",
    "--uxp-host-widget-hover-background-color": "#d0d0d0",
    "--uxp-host-widget-hover-text-color": "#000000",
    "--uxp-host-widget-hover-border-color": "#aaaaaa",
    "--uxp-host-text-color-secondary": "#666666",
    "--uxp-host-link-hover-text-color": "#0044aa",
    "--uxp-host-label-text-color": "#444444",
  },
  lightest: {
    "--uxp-host-background-color": "#f5f5f5",
    "--uxp-host-text-color": "#1a1a1a",
    "--uxp-host-border-color": "#dddddd",
    "--uxp-host-link-text-color": "#0066cc",
    "--uxp-host-widget-hover-background-color": "#e0e0e0",
    "--uxp-host-widget-hover-text-color": "#000000",
    "--uxp-host-widget-hover-border-color": "#bbbbbb",
    "--uxp-host-text-color-secondary": "#555555",
    "--uxp-host-link-hover-text-color": "#0044aa",
    "--uxp-host-label-text-color": "#333333",
  },
};

export const getColorScheme = async () => {
  //@ts-ignore
  const theme = (document.theme?.getCurrent?.() || "darkest") as string;
  const colors = colorTable[theme] || colorTable["darkest"];
  return { theme, colors };
};
