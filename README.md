# HTML Publish

Codex skill for creating and publishing standalone HTML documents as shareable hosted links through the Hosted HTML Renderer API.

## Install

Clone this repository into your Codex skills directory:

```bash
mkdir -p ~/.codex/skills
git clone git@github.com:arrowarcher1/html-publish.git ~/.codex/skills/html-publish
```

Restart Codex after installing so the skill list is reloaded.

## Configuration

Set these environment variables in the shell where Codex runs:

```bash
export HTML_RENDERER_ENDPOINT="https://html.example.com"
export HTML_RENDERER_TOKEN="your-scoped-token"
```

`HTML_RENDERER_ENDPOINT` is the base URL for the renderer service. `HTML_RENDERER_TOKEN` is a scoped API token for publishing, and optionally deleting, hosted renders.

## Usage

Ask Codex to use the skill:

```text
Use $html-publish to create a standalone HTML report and publish it as a link.
```

The bundled scripts can also be run directly from the skill directory:

```bash
node scripts/publish-html.mjs /path/to/doc.html --title "Document title"
node scripts/delete-render.mjs https://html.example.com/d/render-id
```

Optional publish flags:

- `--expires-at <iso-date>` sets an expiration timestamp.
- `--allow-scripts` requests a looser Content Security Policy for interactive documents.

## Safety

Do not commit real renderer tokens or `.env` files. The scripts read credentials from environment variables at runtime.
