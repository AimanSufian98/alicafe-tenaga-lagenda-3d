/** Resolves public assets cleanly under both root (`/`) and GitHub Pages subpath (`/repo/`). */
export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanRel = relativePath.replace(/^\/+/, '');
  return `${cleanBase}${cleanRel}`;
}

/** Detects mobile touch phones/tablets for adaptive ≥30-60 FPS WebGL defaults. */
export function isMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const touchSmall = window.innerWidth <= 900 && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
  return /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || touchSmall;
}

export function isIosSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    Boolean((navigator as unknown as { standalone?: boolean }).standalone);
  return isIos && !isStandalone;
}
