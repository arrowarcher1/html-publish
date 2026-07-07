---
name: html-publish
description: Create, publish, find, list, inspect, manage, update, or remove shareable hosted standalone HTML documents through the Hosted HTML Renderer API. Use when the user asks to create an HTML doc/report/page and share it as a link, publish generated HTML, find already-published docs/renders, delete/unpublish a previous render by exact URL/id or by a vague description such as "the smoke test" or "old docs", update hosted render metadata, or produce a document intended for browser viewing instead of a local file.
---

# HTML Publish

## Requirements

Use this skill only when the environment has:

- `HTML_RENDERER_ENDPOINT`: base service URL, for example `https://html.example.com`
- `HTML_RENDERER_TOKEN`: raw scoped API token

If either variable is missing, create the HTML file locally and tell the user the missing variable.

## Publish Workflow

1. Create a complete standalone `.html` file with `<!doctype html>`, `<html>`, `<head>`, and `<body>`.
2. Keep CSS inline unless external assets are intentionally required.
3. Do not include JavaScript unless the user asks for interactivity or the document requires it.
4. Publish with `scripts/publish-html.mjs`.
5. Return the generated URL to the user.

Run from the skill directory:

```bash
node scripts/publish-html.mjs /path/to/doc.html --title "Document title"
```

Optional flags:

- `--expires-at <iso-date>` sets an expiration timestamp.
- `--allow-scripts` requests a looser Content Security Policy for interactive documents.

The service may reject `--allow-scripts` or other actions if the configured token lacks permission. Report 401/403 responses directly.

## List and Find Workflow

When the user refers to an already-published document without an exact render URL or id, list renders through the admin API and match by title, metadata, or URL:

```bash
node -e 'const e=process.env.HTML_RENDERER_ENDPOINT.replace(/\/+$/,""); const t=process.env.HTML_RENDERER_TOKEN; fetch(`${e}/api/admin/renders`, {headers:{authorization:`Bearer ${t}`}}).then(async r => { const d=await r.json().catch(()=>({})); if(!r.ok) throw new Error(d.error || `list failed with ${r.status}`); console.log(JSON.stringify(d.renders, null, 2)); })'
```

If exactly one render clearly matches the user's request, act on it. If multiple renders match, ask which one to use.

## Delete Workflow

Only delete a hosted render when the user explicitly asks to delete, remove, unpublish, or replace an existing render. Accept either a specific render URL/id or a clear match found through the list workflow. Never delete unrelated renders as cleanup.

Run from the skill directory:

```bash
node scripts/delete-render.mjs https://html.example.com/d/render-id
```

If deletion fails with 403, tell the user the configured token does not have delete permission.

## Output Rules

- After publishing, provide the share URL.
- Mention local file path only when useful for continued editing.
- If publishing fails, keep the generated HTML file and report the exact failure.
- Do not expose `HTML_RENDERER_TOKEN` in output, logs, documents, or generated HTML.
