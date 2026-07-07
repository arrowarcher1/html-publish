#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { basename } from "node:path";

const args = process.argv.slice(2);

if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
  printUsage();
  process.exit(args.length === 0 ? 1 : 0);
}

const file = args[0];
const options = parseOptions(args.slice(1));
const endpoint = stripTrailingSlash(process.env.HTML_RENDERER_ENDPOINT || "");
const token = process.env.HTML_RENDERER_TOKEN || "";

if (!endpoint) {
  fail("HTML_RENDERER_ENDPOINT is required");
}
if (!token) {
  fail("HTML_RENDERER_TOKEN is required");
}

const html = await readFile(file, "utf8");
const title = options.title || inferTitle(html) || basename(file);
const body = {
  html,
  title,
  ...(options.expiresAt ? { expiresAt: options.expiresAt } : {}),
  ...(options.allowScripts ? { allowScripts: true } : {})
};

const response = await fetch(`${endpoint}/api/render`, {
  method: "POST",
  headers: {
    authorization: `Bearer ${token}`,
    "content-type": "application/json"
  },
  body: JSON.stringify(body)
});

const data = await response.json().catch(() => ({}));
if (!response.ok) {
  fail(data.error || `publish failed with ${response.status}`);
}

console.log(data.url);

function parseOptions(items) {
  const parsed = {};
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    if (item === "--title") {
      parsed.title = requiredValue(items, ++i, "--title");
    } else if (item === "--expires-at") {
      parsed.expiresAt = requiredValue(items, ++i, "--expires-at");
    } else if (item === "--allow-scripts") {
      parsed.allowScripts = true;
    } else {
      fail(`unknown option: ${item}`);
    }
  }
  return parsed;
}

function requiredValue(items, index, flag) {
  const value = items[index];
  if (!value || value.startsWith("--")) {
    fail(`${flag} requires a value`);
  }
  return value;
}

function inferTitle(html) {
  const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  return match ? decodeBasicEntities(match[1].trim()) : "";
}

function decodeBasicEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function stripTrailingSlash(value) {
  return value.replace(/\/+$/, "");
}

function printUsage() {
  console.error(`Usage: node scripts/publish-html.mjs <file.html> [--title <title>] [--expires-at <iso-date>] [--allow-scripts]

Environment:
  HTML_RENDERER_ENDPOINT  https://html.example.com
  HTML_RENDERER_TOKEN     raw scoped token
`);
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
