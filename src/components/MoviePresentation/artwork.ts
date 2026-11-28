export function getBackdropUrl(source?: string) {
  if (!source) return undefined;

  try {
    const url = new URL(source, window.location.href);
    const host = url.hostname.replace(/\.$/, "");
    const loopback = host === "localhost" || host.endsWith(".localhost") || host.startsWith("127.") || host === "[::1]";
    if (loopback && url.origin !== window.location.origin) return undefined;
    return source;
  } catch {
    return undefined;
  }
}
