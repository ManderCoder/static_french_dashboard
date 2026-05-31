

const DEFAULT_ALLOWED_PROTOCOLS = new Set(["https:"]);


export function safeExternalUrl(
  value: unknown,
  options?: {
    allowedProtocols?: Iterable<string>;
    allowedHosts?: Iterable<string>;
  },
): string | null {
  if (typeof value !== "string" || value.trim() === "") return null;

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return null;
  }

  const protocols = options?.allowedProtocols
    ? new Set(options.allowedProtocols)
    : DEFAULT_ALLOWED_PROTOCOLS;
  if (!protocols.has(parsed.protocol)) return null;

  if (options?.allowedHosts) {
    const hosts = new Set(options.allowedHosts);
    if (!hosts.has(parsed.hostname)) return null;
  }

  return parsed.toString();
}


export function safeInternalPath(
  value: string | null | undefined,
  fallback: string,
): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}
