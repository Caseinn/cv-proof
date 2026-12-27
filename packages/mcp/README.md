# cv-proof-mcp

Local stdio MCP server for editing a CV Proof draft and generating an A4 PDF. Drafts and PDFs stay on the user's machine.

## Requirements

- Node.js 20 or newer
- Google Chrome or Microsoft Edge installed
- Optional: `CV_PROOF_BROWSER_EXECUTABLE_PATH` for another Chromium-based browser

The package uses `playwright-core` and does not download its own browser.

## MCP client setup

The package is published on npm as `cv-proof-mcp`. Add this server to a compatible MCP client without cloning the project:

```json
{
	"mcpServers": {
		"cv-proof": {
			"command": "npx",
			"args": ["-y", "cv-proof-mcp"],
			"env": {
				"CV_PROOF_URL": "https://cv.ditorifki.my.id"
			}
		}
	}
}
```

`bunx cv-proof-mcp` also works.

## Tools

| Tool             | Purpose                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------- |
| `get_cv_schema`  | Returns the blank CV template, example entry, section metadata, editor URL, and paths.      |
| `get_cv_draft`   | Returns the saved draft JSON, summary, editor URL, and local paths.                         |
| `set_cv_draft`   | Validates and replaces the draft with a complete CV document.                               |
| `reset_cv_draft` | Replaces the draft with the blank CV starter.                                               |
| `generate_pdf`   | Opens the configured editor in headless Chrome or Edge and writes an A4 PDF from the draft. |

Typical agent flow: `get_cv_schema` → `get_cv_draft` → `set_cv_draft` → `generate_pdf`.

## How it works

`generate_pdf` starts a local headless browser, opens `CV_PROOF_URL/editor`, injects the saved draft into that page's localStorage, waits for the paginated A4 preview, and renders the editor's print layout with `page.pdf({ preferCSSPageSize: true, printBackground: true })`.

The server never publishes or changes the public CV at `/`, `/cv.json`, or `public/cv.json`.

## Configuration

- `CV_PROOF_URL`: CV Proof site URL. Default: `https://cv.ditorifki.my.id`. Use `http://localhost:4321` for local development.
- `CV_PROOF_MCP_DRAFT_PATH`: local draft file path. Default: `~/.cv-proof-mcp/draft.json`.
- `CV_PROOF_OUTPUT_DIR`: default PDF output directory. Default: current working directory.
- `CV_PROOF_BROWSER_CHANNEL`: Playwright browser channel such as `chrome` or `msedge`; Chrome and Edge are tried automatically.
- `CV_PROOF_BROWSER_EXECUTABLE_PATH`: explicit Chromium-based browser executable path.

## Local development

```bash
bun install
bun run build
node dist/index.js
```

Run type checking with `bun run typecheck`.
