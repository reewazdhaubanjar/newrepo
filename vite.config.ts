import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// The workspace is served to the browser through a preview proxy host, so we
// bind to 0.0.0.0 and allow any host header. API calls use relative URLs and
// Vite proxies them to the Node backend — the browser never talks to the
// backend port directly, and API keys never reach the client.
export default defineConfig({
  // GitHub Pages project sites are served from a subpath (/newrepo/), so the
  // Pages workflow builds with VITE_BASE=/newrepo/. Vercel/local default to "/".
  base: process.env.VITE_BASE || "/",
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
