export type Environment = 'local' | 'develop'

// Set VITE_ENVIRONMENT=local or VITE_ENVIRONMENT=develop in your .env file.
// Defaults to 'local' in dev and 'develop' in production builds.
export const environment: Environment =
  (import.meta.env.VITE_ENVIRONMENT as Environment | undefined) ??
  (import.meta.env.DEV ? 'local' : 'develop')

export const API_BASE_URL =
  environment === 'local'
    ? 'http://localhost:3001/v1/api'
    : 'http://206.189.70.95:3001/v1/api'
