import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "grok/canvas": path.resolve(__dirname, "src/grok-canvas-shim.tsx"),
    },
  },
  server: {
    proxy: {
      "/ws": {
        target: "ws://localhost:3000",
        ws: true,
      },
      "/healthz": "http://localhost:3000",
    },
  },
});
