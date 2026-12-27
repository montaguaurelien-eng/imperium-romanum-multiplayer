import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  base: "./",
  plugins: [react()],
  resolve: {
    alias: {
      "grok/canvas": path.resolve(__dirname, "src/grok-canvas-shim.tsx"),
      mqtt: path.resolve(__dirname, "node_modules/mqtt/dist/mqtt.esm.js"),
    },
  },
});
