import { redirect } from "next/navigation";
import { normalizeSlug } from "@/lib/short-links.mjs";

// Compatibility with links shared while NEXT_PUBLIC_HOST was undefined.
// This route does not use an environment variable or require MongoDB;
// the canonical /[shorturl] route handles the lookup and redirect.
export default async function LegacyUndefinedLink({ params }) {
  const { shorturl } = await params;
  const slug = normalizeSlug(shorturl);
  redirect(slug ? `/${encodeURIComponent(slug)}` : "/");
}
