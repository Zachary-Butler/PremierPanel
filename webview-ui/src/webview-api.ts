export const pingWebview = () => {
  return "hello from webview";
};

export const updateColorScheme = (val: {
  theme: string;
  colors: Record<string, string>;
}) => {
  const { colors } = val;
  const root = document.querySelector(":root") as HTMLElement;
  for (const key in colors) {
    root.style.setProperty(key, colors[key]);
  }
};

export type WebviewAPI = {
  pingWebview: typeof pingWebview;
  updateColorScheme: typeof updateColorScheme;
};
