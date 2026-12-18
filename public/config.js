const isLocal =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1";

// Works locally on localhost:3000, and automatically uses your Render URL in production
const API_BASE_URL = isLocal
  ? "http://localhost:3000"
  : window.location.origin;