import "./app.css";
import App from "./main.svelte";
import { mount } from "svelte";

const start = () =>
  mount(App, {
    target: document.getElementById("app")!,
  });

if (typeof process !== "undefined" && process?.version?.includes("uxp")) {
  start();
} else {
  document.addEventListener("DOMContentLoaded", start);
}
