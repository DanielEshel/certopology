import { MIN_SUPPORTED_PROTOCOL_VERSION } from './protocol';

/**
 * Mozilla Add-ons (AMO) listing URL for Certopology GNS3 Lab Bridge.
 * Override at build/deploy time via `NEXT_PUBLIC_FIREFOX_AMO_URL`.
 */
export const FIREFOX_AMO_URL =
  process.env.NEXT_PUBLIC_FIREFOX_AMO_URL?.trim() ||
  'https://addons.mozilla.org/firefox/addon/certopology-gns3-lab-bridge/';

export const MIN_BRIDGE_PROTOCOL_VERSION = MIN_SUPPORTED_PROTOCOL_VERSION;

export type BrowserFamily = 'firefox' | 'chromium' | 'safari' | 'other';

/**
 * Lightweight user-agent check to tailor onboarding instructions.
 * Safe to call during SSR (returns 'other' when `navigator` is unavailable).
 */
export function detectBrowser(userAgent?: string): BrowserFamily {
  const ua =
    userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  if (!ua) return 'other';

  const lower = ua.toLowerCase();
  if (lower.includes('firefox/') || lower.includes('fxios/')) {
    return 'firefox';
  }
  if (
    lower.includes('chrome/') ||
    lower.includes('chromium/') ||
    lower.includes('edg/') ||
    lower.includes('opr/') ||
    lower.includes('brave/')
  ) {
    return 'chromium';
  }
  if (lower.includes('safari/') && !lower.includes('chrome/')) {
    return 'safari';
  }
  return 'other';
}
