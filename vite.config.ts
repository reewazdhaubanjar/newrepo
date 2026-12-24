import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The workspace is served to the browser through a preview proxy host, so we
// bind to 0.0.0.0 and allow any host header.
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: true,
  },
  preview: {
    host: true,
    port: 4173,
    allowedHosts: true,
  },
});
