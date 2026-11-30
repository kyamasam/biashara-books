const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

/**
 * The backend stores photo URLs either as absolute URLs on its own origin or as
 * relative `/uploads/...` paths. Point both at the configured API origin.
 */
export const resolveMediaUrl = (url?: string | null): string | null => {
  if (!url) return null;
  try {
    const base = new URL(API_BASE_URL);
    const parsed = new URL(url, base.origin);
    if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
      parsed.protocol = base.protocol;
      parsed.hostname = base.hostname;
      parsed.port = base.port;
    }
    return parsed.toString();
  } catch {
    return url;
  }
};
