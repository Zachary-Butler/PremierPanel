/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BOLT_MODE: string;
  readonly VITE_BOLT_WEBVIEW_UI: string;
  readonly VITE_BOLT_WEBVIEW_PORT: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "*.svelte" {
  import type { Component } from "svelte";
  const component: Component;
  export default component;
}
