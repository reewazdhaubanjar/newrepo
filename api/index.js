// Vercel serverless entry point.
// vercel.json rewrites every /api/* request to this function, which simply
// re-exports the Express app from server/index.js. All routes (/api/chat,
// /api/health, /api/auth/*) are handled there.
import app from "../server/index.js";

export default app;
