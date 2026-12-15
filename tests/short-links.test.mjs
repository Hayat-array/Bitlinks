import test from "node:test";
import assert from "node:assert/strict";
import { buildShortLink, normalizeDestination, normalizeSlug } from "../lib/short-links.mjs";

test("creates short URL from actual deployment origin", () => {
  assert.equal(
    buildShortLink("https://bitlink-roan.vercel.app/shorten", "stry"),
    "https://bitlink-roan.vercel.app/stry"
  );
  assert.equal(
    buildShortLink("https://bitlink-roan.vercel.app", "my-link"),
    "https://bitlink-roan.vercel.app/my-link"
  );
});

test("does not generate undefined or malformed short links", () => {
  assert.equal(buildShortLink(undefined, "stry"), null);
  assert.equal(buildShortLink("undefined", "stry"), null);
  assert.equal(buildShortLink("https://example.com", ""), null);
});

test("rejects reserved or invalid short paths", () => {
  for (const slug of ["api", "shorten", "About", "undefined", "a/b", "bad space", "..", ""]) {
    assert.equal(normalizeSlug(slug), null, slug);
  }
  assert.equal(normalizeSlug("stry"), "stry");
  assert.equal(normalizeSlug("my_custom-link"), "my_custom-link");
});

test("only allows http and https destination URLs", () => {
  assert.equal(normalizeDestination(" https://example.com/path "), "https://example.com/path");
  assert.equal(normalizeDestination("http://example.com"), "http://example.com/");
  for (const value of ["javascript:alert(1)", "file:///etc/passwd", "not a url", "https://user:pass@example.com"]) {
    assert.equal(normalizeDestination(value), null, value);
  }
});
