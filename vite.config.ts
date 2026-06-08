import { defineConfig } from "vite";
import { runAction, uxp } from "vite-uxp-plugin";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { config } from "./uxp.config";

const action = process.env.BOLT_ACTION;
const mode = process.env.MODE;
if (mode) process.env.VITE_BOLT_MODE = mode;
process.env.VITE_BOLT_WEBVIEW_UI = (config.webviewUi === true).toString();
process.env.VITE_BOLT_WEBVIEW_PORT = config.webviewReloadPort.toString();

if (action) runAction(config, action);

export default defineConfig({
  base: "./",
  plugins: [uxp(config, mode), svelte()],
  build: {
    sourcemap: mode && ["dev", "build"].includes(mode) ? true : false,
    minify: false,
    rollupOptions: {
      external: [
        "premierepro",
        "uxp",
        "fs",
        "os",
        "path",
        "process",
        "shell",
      ],
      output: {
        format: "iife",
      },
    },
  },
  publicDir: "public",
});
