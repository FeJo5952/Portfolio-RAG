export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    // Next.js can construct an internal localhost URL behind a reverse proxy.
    // The HTTP Host header describes the actual destination used by the browser.
    const host = request.headers.get("host") || new URL(request.url).host;
    return new URL(origin).host.toLowerCase() === host.toLowerCase();
  } catch { return false; }
}
