export type AppEnvironment = 'dev' | 'prod';

export const DEV_ADMIN_EMAIL = 'esheld23@gmail.com';
export const DEV_SITE_URL = 'https://certopology-dev.cloud.run';
export const PROD_SITE_URL = 'https://certopology.cloud.run';

const EMAIL_PATTERN = /^[a-z0-9._%+-]+@[a-z0-9.-]+[.][a-z]{2,}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  return normalized.length > 0 && normalized.length <= 254 && EMAIL_PATTERN.test(normalized);
}

export function isDevAdminEmail(email: string | null | undefined): boolean {
  if (!email) {
    return false;
  }
  return normalizeEmail(email) === DEV_ADMIN_EMAIL;
}

/**
 * Resolves whether this instance runs in locked dev mode or open prod mode.
 *
 * Hostname checks take precedence on known Cloud Run hosts so promoting `dev`
 * into `main` can never accidentally open the dev site to guests or gate prod.
 */
export function resolveAppEnvironment(hostname?: string | null): AppEnvironment {
  if (hostname) {
    const host = hostname.split(':')[0].trim().toLowerCase();
    if (
      host === 'certopology-dev.cloud.run' ||
      host.startsWith('certopology-dev.') ||
      host.startsWith('certopology-dev-')
    ) {
      return 'dev';
    }
    if (
      host === 'certopology.cloud.run' ||
      host.startsWith('certopology-')
    ) {
      return 'prod';
    }
  }

  const configured =
    process.env.NEXT_PUBLIC_APP_ENV?.trim().toLowerCase() ||
    process.env.APP_ENV?.trim().toLowerCase();
  if (configured === 'prod' || configured === 'production') {
    return 'prod';
  }
  if (configured === 'dev' || configured === 'development' || configured === 'staging') {
    return 'dev';
  }

  // Fail closed when unspecified so local dev or unmapped preview hosts stay protected.
  return 'dev';
}

export function isAiInterfaceEnabled(hostname?: string | null): boolean {
  return resolveAppEnvironment(hostname) === 'dev';
}

export function getRequestHostname(request: Request): string | null {
  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  if (forwardedHost) {
    return forwardedHost;
  }
  const host = request.headers.get('host')?.trim();
  if (host) {
    return host;
  }
  try {
    return new URL(request.url).hostname;
  } catch {
    return null;
  }
}

export function isAiInterfaceEnabledForRequest(request: Request): boolean {
  return isAiInterfaceEnabled(getRequestHostname(request));
}

export function createAiDisabledResponse(): Response {
  return new Response(null, { status: 404 });
}
