/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Backend origin when the frontend is hosted separately (e.g. GitHub Pages). */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
