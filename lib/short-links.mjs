// Keep validation independent from Next.js so it can be regression-tested.
export const normalizeDestination = (input) => {
  if (typeof input !== "string") return null;
  try {
    const parsed = new URL(input.trim());
    if (!["http:", "https:"].includes(parsed.protocol)) return null;
    if (!parsed.hostname || parsed.username || parsed.password) return null;
    return parsed.toString();
  } catch {
    return null;
  }
};

const reserved = new Set(["api", "about", "contact", "shorten", "signup", "login", "_next", "favicon.ico", "undefined"]);
export const normalizeSlug = (input) => {
  if (typeof input !== "string") return null;
  const slug = input.trim();
  if (!/^[a-zA-Z0-9_-]{3,64}$/.test(slug)) return null;
  if (reserved.has(slug.toLowerCase())) return null;
  return slug;
};

export const buildShortLink = (origin, slug) => {
  const safeSlug = normalizeSlug(slug);
  if (!safeSlug || typeof origin !== "string") return null;
  try {
    const base = new URL(origin);
    if (!["http:", "https:"].includes(base.protocol)) return null;
    return new URL("/" + encodeURIComponent(safeSlug), base).toString();
  } catch {
    return null;
  }
};
