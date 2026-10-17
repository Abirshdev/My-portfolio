/**
 * Base API URL resolver
 * In development, defaults to relative path /api (proxied by Vite to localhost:5000)
 * In production, uses VITE_API_URL if configured (e.g., https://your-backend.onrender.com)
 */
const API_BASE = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace(/\/$/, '') : '';

export function getApiUrl(endpoint) {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE}${cleanEndpoint}`;
}
