/**
 * Centralized Certopology web app origins mirrored with `certopology-gns3-bridge`.
 *
 * Keep `PROD_ORIGINS` aligned with `certopology-gns3-bridge/src/shared/origins.ts`.
 */

export const PROD_ORIGINS: readonly string[] = [
  'https://certopology.cloud.run',
  'https://certopology-dev.cloud.run',
];

export const DEV_ORIGINS: readonly string[] = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
];

export function getAllowedOrigins(isDev: boolean): string[] {
  return isDev ? [...PROD_ORIGINS, ...DEV_ORIGINS] : [...PROD_ORIGINS];
}

export function getContentScriptMatches(isDev: boolean): string[] {
  return getAllowedOrigins(isDev).map((origin) => `${origin}/*`);
}
