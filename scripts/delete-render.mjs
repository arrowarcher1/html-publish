#!/usr/bin/env node
const idOrUrl = process.argv[2];
const endpoint = stripTrailingSlash(process.env.HTML_RENDERER_ENDPOINT || "");
const token = process.env.HTML_RENDERER_TOKEN || "";

if (!idOrUrl || process.argv.includes("--help") || process.argv.includes("-h")) {
  console.error(`Usage: node scripts/delete-render.mjs <render-id-or-url>

Environment:
  HTML_RENDERER_ENDPOINT  https://html.example.com
  HTML_RENDERER_TOKEN     raw token with render:delete scope
`);
  process.exit(idOrUrl ? 0 : 1);
}
if (!endpoint) fail("HTML_RENDERER_ENDPOINT is required");
if (!token) fail("HTML_RENDERER_TOKEN is required");

const id = extractId(idOrUrl);
const response = await fetch(`${endpoint}/api/render/${encodeURIComponent(id)}`, {
  method: "DELETE",
  headers: { authorization: `Bearer ${token}` }
});
const data = await response.json().catch(() => ({}));
if (!response.ok) fail(data.error || `delete failed with ${response.status}`);
console.log(`deleted ${id}`);

function extractId(value) {
  try {
    const url = new URL(value);
    const match = url.pathname.match(/^\/d\/([^/]+)$/);
    if (match) return match[1];
  } catch {
    // Treat as a raw id below.
  }
  if (!/^[A-Za-z0-9_-]{12,64}$/.test(value)) {
    fail("expected a render id or /d/:id URL");
  }
  return value;
}

function stripTrailingSlash(value) {
  return value.replace(/\/+$/, "");
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
