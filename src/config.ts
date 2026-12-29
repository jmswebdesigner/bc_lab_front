export type Environment = 'local' | 'develop'

// Set VITE_ENVIRONMENT=local or VITE_ENVIRONMENT=develop in your .env file.
// Defaults to 'local' in dev and 'develop' in production builds.
export const environment: Environment =
  (import.meta.env.VITE_ENVIRONMENT as Environment | undefined) ??
  (import.meta.env.DEV ? 'local' : 'develop')

// VITE_API_BASE_URL overrides everything (e.g. http://localhost:3001/v1/api).
// In production builds, requests go through the same-origin '/api' proxy
// (see vercel.json) to avoid mixed-content blocking on HTTPS.
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD
    ? '/api'
    : environment === 'local'
      ? 'http://localhost:3001/v1/api'
      : 'http://206.189.70.95:3001/v1/api')

// RWA assets API lives at /api/* (without /v1) on the same host.
// VITE_RWA_API_BASE_URL overrides it.
export const RWA_API_BASE_URL =
  import.meta.env.VITE_RWA_API_BASE_URL ||
  (import.meta.env.PROD
    ? '/api'
    : environment === 'local'
      ? 'http://localhost:3001/api'
      : 'http://206.189.70.95:3001/api')
