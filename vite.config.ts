import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// The workspace is served to the browser through a preview proxy host, so we
// bind to 0.0.0.0 and allow any host header. API calls use relative URLs and
// Vite proxies them to the Node backend — the browser never talks to the
// backend port directly, and API keys never reach the client.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: true,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8787",
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: true,
    port: 4173,
    allowedHosts: true,
  },
});
