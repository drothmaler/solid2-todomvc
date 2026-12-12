import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
  // Relative asset URLs, so the build works from any sub-path (e.g. GitHub Pages).
  base: "./",
  plugins: [solid()],
  build: {
    target: "esnext"
  }
});
