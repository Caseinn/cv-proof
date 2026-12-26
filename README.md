# CV Proof

> Build, proof, and publish an ATS-friendly A4 CV.

A static CV site by Dito Rifki Irawan (Caseinn). The public route renders a published CV snapshot as true A4 pages, while `/editor` is a public try-out and drafting tool in the same ATS style. Drafts stay in the browser, export to PDF through the print dialog, and publish by replacing a JSON snapshot in the project. A local MCP package also lets compatible AI agents edit a draft and generate the same PDF on their machine.

## In One Minute

- `/` loads `public/cv.json`, validates it, and renders the published CV as A4 pages.
- When `public/cv.json` is missing or invalid, `/` falls back to the bundled original template.
- `/editor` opens a local draft editor. Drafts auto-save to browser storage and never change `/`.
- Exporting JSON from the editor and replacing `public/cv.json` publishes a new CV.
- The site is fully static, with no login or backend. Repository and deployment access are the publishing permission.
- `cv-proof-mcp` is an optional local stdio MCP server for AI agents, published on npm. It saves a private draft, renders the same A4 PDF with local headless Chrome or Edge, and never changes `/`. No repo clone is needed to use it.

## What You See

- **Resume (`/`)**: the published CV snapshot on stacked A4 pages, scaled to preserve the same desktop layout on tablets and phones.
- **Floating editor link**: a **Make Your Own CV** button on `/` opens `/editor` without changing the published CV.
- **CV Proof editor (`/editor`)**: a blank A4 starter plus **Load Sample CV** in the same style.
- **Content editor**: name, contact links, summary, photo, education, work experience, organizations, certifications, and skills.
- **Design controls**: font family, base size, line height, link color, uppercase headings, justified body text, photo visibility, and A4 margins.
- **Sections**: rename, reorder, show or hide, add custom sections, and delete sections with everything inside them.
- **Live preview**: A4 pagination updates as you edit, with a draggable editor/preview split on wide screens.
- **Compact editor layout**: phones and tablets switch between Preview and Customize panes, with fit-to-width scaling and a remembered desktop/laptop recommendation dialog.
- **Onboarding tour**: first-time editors get a short guided tour of Preview, Content, Sections, Design, Data, and Save PDF; completing or skipping it is remembered in the browser.
- **Export and PDF**: JSON export/import plus **Save PDF** through the browser print dialog.
- **MCP package (`cv-proof-mcp`)**: published on npm as a local stdio server so agents can read the schema, edit and save a private draft, reset it, and generate an A4 PDF. Source lives in `packages/mcp`; users install it with `npx` or `bunx` without cloning.
- **About page (`/about`)**: explains the site, data sources, licensing, publishing, PDF export, optional local MCP server, and common questions via an FAQ accordion.
- **404 page**: a clean not-found page with links back to the resume and the editor.

## How the App Works

```mermaid
flowchart TD
    A["public/cv.json"] --> B["src/lib/cv/published.ts fetches and validates the snapshot"]
    B --> C["CvPublicView renders the published CV"]
    C --> D["CvSheet or CvContinuousSheet lays out A4 pages"]
    E["/editor opens CvApp"] --> F["Draft auto-saves to localStorage"]
    F --> G["Export JSON from the Data panel"]
    G --> A
    H["packages/mcp stdio server"] --> I["Writes a private local draft"]
    I --> J["Loads /editor in local headless Chrome or Edge"]
    J --> K["Writes an A4 PDF locally"]
```

## Use the MCP Server From npm (No Clone)

`cv-proof-mcp` is an optional local stdio MCP server for compatible AI agents, published on [npm](https://www.npmjs.com/package/cv-proof-mcp). It runs on your machine and needs Node.js 20 or newer plus Google Chrome or Microsoft Edge. It does not need the website source, and it is not a hosted remote server.

Add it directly to a compatible MCP client:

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

`bunx cv-proof-mcp` also works in place of `npx -y cv-proof-mcp`.

The server keeps a private draft in `~/.cv-proof-mcp/draft.json` by default and renders an A4 PDF by opening the configured CV Proof editor at `/editor` in local headless Chrome or Edge with Playwright. It never publishes or changes the public CV at `/`, `/cv.json`, or `public/cv.json`.

Tools exposed over stdio:

| Tool             | Purpose                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------- |
| `get_cv_schema`  | Returns the blank CV template, example entry, section metadata, editor URL, and paths.      |
| `get_cv_draft`   | Returns the saved draft JSON, summary, editor URL, and local paths.                         |
| `set_cv_draft`   | Validates and replaces the draft with a complete CV document.                               |
| `reset_cv_draft` | Replaces the draft with the blank CV starter.                                               |
| `generate_pdf`   | Opens the configured editor in headless Chrome or Edge and writes an A4 PDF from the draft. |

Environment variables:

- `CV_PROOF_URL` targets the CV Proof site. Default: `https://cv.ditorifki.my.id`. Set `http://localhost:4321` for local development.
- `CV_PROOF_MCP_DRAFT_PATH` overrides the local draft file path.
- `CV_PROOF_OUTPUT_DIR` overrides the default directory for generated PDFs (the current working directory).
- `CV_PROOF_BROWSER_CHANNEL` selects a Playwright browser channel such as `chrome` or `msedge`. By default the server tries Chrome, then Edge.
- `CV_PROOF_BROWSER_EXECUTABLE_PATH` points to an explicit Chromium-based browser executable.

A typical agent flow is `get_cv_schema` → `get_cv_draft` → `set_cv_draft` → `generate_pdf`. The generated PDF uses the editor's A4 print layout and keeps text selectable.

### Package Development From Source

Clone the repository and build the local source only if you want to develop or test the package itself:

```bash
cd packages/mcp
bun install
bun run build
node dist/index.js
```

| Command                                | Action                                          |
| -------------------------------------- | ----------------------------------------------- |
| `cd packages/mcp && bun install`       | Install MCP package dependencies                |
| `cd packages/mcp && bun run typecheck` | Typecheck the MCP package                       |
| `cd packages/mcp && bun run build`     | Compile the MCP server to `packages/mcp/dist`   |
| `cd packages/mcp && bun run start`     | Run the MCP server over stdio (`dist/index.js`) |

## Website Setup (Clone Required)

This setup is only for running or building the static website. To use only the MCP server, use the npm setup above; no clone is needed.

You need Bun and a Node.js 22.23.4 or newer runtime.

1. Clone the repository and run `bun install`.
2. Optional: set `SITE_URL` in your deployment environment to the public origin used for canonical, sitemap, robots, and llms URLs. It defaults to `https://cv.ditorifki.my.id`.
3. Start the local dev server with `bun dev`.
4. Build the static site with `bun run build`.
5. Deploy `./dist/` to any static host.

When starting the dev server through an agent, use `astro dev --background` and manage it with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Commands

| Command             | Action                                          |
| ------------------- | ----------------------------------------------- |
| `bun install`       | Install dependencies                            |
| `bun dev`           | Start the dev server (usually `localhost:4321`) |
| `bun run build`     | Build the production site to `./dist/`          |
| `bun run preview`   | Preview the production build locally            |
| `bun run typecheck` | Run `astro check`                               |
| `bun run lint`      | Run ESLint (`lint:fix` applies fixes)           |
| `bun run format`    | Format with Prettier (`format:check` to verify) |

## Publishing

1. Open `/editor` and edit the draft. The preview updates live.
2. Verify the A4 pagination in the preview.
3. Open **Data** and click **Export JSON**.
4. Replace `public/cv.json` with the exported file.
5. Commit and deploy the site.

Existing drafts saved under the legacy `online-cv:document:v1` key are migrated once into the draft key `online-cv:draft:v1`.

## Customization

- **Content**: name, contact links, summary, photo, education, work experience, organizations, certifications, and skills. Education keeps degree and GPA as separate inputs while the sheet renders them on the same degree line. Add, edit, reorder, and remove entries; clear a field or an entire entry to omit it from the sheet. Use the **Expand All / Collapse All** toggle to open or close every accordion at once.
- **Dates**: entries use structured start/end month and year controls with a **Present** switch for ongoing roles. Certifications use **Issued** and optional **Valid Until** fields. The sheet renders consistent en dash ranges, and **Enter Custom Date** keeps a free-text fallback for unusual date formats.
- **Links in text**: summary, intros, and bullets accept `[label](url)` syntax. Certification entries have a separate verification URL field.
- **Design**: font family, base size, line height, link color, uppercase headings, justified body text, photo visibility, and A4 margins.
- **Sections**: rename, reorder, show or hide sections, add custom sections, and delete sections with everything inside them. Custom sections can use entry lists or skill rows. Empty sections are left off the sheet automatically.
- **Data**: auto-saved local draft, JSON export/import, **Load Sample CV**, and **Start Blank CV**.
- **PDF**: **Save PDF** opens the print dialog; pick **Save as PDF** as the destination. Preview and PDF output are always A4 (210 × 297 mm), and both use the same paginated layout. Entries stay whole instead of splitting across pages. The sheet is real text and links, not an image, so it stays readable by applicant tracking systems.
- **Editor layout**: on wide screens, drag the divider between preview and editor to resize them; double-click the divider to reset, or focus it and use the arrow keys. The editor width is saved in the browser. Below 1024px, use the toolbar toggle to switch between Preview and Customize; the first visit shows a dismissible desktop/laptop recommendation and a short guided tour. The editor toolbar also links to `/about`.
- **Photos**: uploaded photos are resized in the browser and stored as data URLs in the local draft, so export a JSON backup before clearing browser storage or moving to another device.

## Project Layout

```text
public/
  cv.json                    # published CV snapshot served at /
  site.webmanifest           # app manifest and icons
  og-image.png               # social preview image (1200x630)
  apple-touch-icon.png       # iOS home screen icon
  icon-192.png, icon-512.png # manifest icons
  sample-avatar.svg          # neutral default avatar used by the sample CV
  favicon.svg, favicon.ico   # browser icons
  me.jpg                     # default template portrait
  fonts/                     # bundled TeX Gyre Heros fonts and license
src/
  components/
    ui/                      # shadcn/ui primitives
    site/
      seo-head.astro         # title, meta, Open Graph, JSON-LD
      not-found-page.astro   # custom 404 content
      about-page.astro       # About page content and layout
      about-faq.tsx          # About page FAQ accordion
      social-footer.astro    # GitHub, Instagram, and LinkedIn footer links
    cv/
      state-card.tsx         # shared loading, empty, and error card
      editor/
        app.tsx              # editor shell for /editor
        toolbar.tsx          # brand bar, About link, pane toggle, Save PDF
        customizer.tsx       # tabbed sidebar shell
        preview.tsx          # proof pane, zoom controls, proof marks
        desktop-notice-dialog.tsx # compact-viewport recommendation dialog
        onboarding-tour.tsx  # first-run guided tour
        content-panel.tsx    # content tab and section accordions
        sections-panel.tsx   # section order, titles, visibility
        design-panel.tsx     # font, size, margins, color, headings
        data-panel.tsx       # export, import, starters, publishing notes
        header-editor.tsx    # name, contacts, summary, photo
        entry-card.tsx       # entry shell with fields and bullets
        entry-dates-editor.tsx # structured date and Present controls
        order-actions.tsx    # shared move and remove controls
        skills-editor.tsx    # skill rows editor
        field.tsx            # labeled text input and textarea
        panel-group.tsx      # titled group of controls
        panel-intro.tsx      # panel heading and description
      public/
        public-view.tsx      # clean published route for /
      sheet/
        sheet.tsx            # A4 page pagination and resume rendering
  hooks/
    use-media-query.ts       # shared responsive hook
    cv/
      use-document.ts        # local draft store and document actions
      use-published-document.ts # published snapshot loader and fallback
      use-editor-split.ts    # persisted editor/preview split
      use-editor-experience.ts # desktop notice and tour visibility state
      use-preview-zoom.ts    # preview fit and zoom state
      use-sheet-fit.ts       # public sheet fit-to-width scaling
  layouts/
    base-layout.astro        # shared HTML shell and head
  lib/
    utils.ts                 # Tailwind class merge helper
    cv/
      defaults.ts            # original template, blank starter, sample content
      published.ts           # public CV snapshot fetch and validation
      flow.ts                # flow units and A4 page packing
      sections.ts            # built-in and custom section metadata and fields
      dates.ts               # structured date parsing, formatting, migration
      design.ts              # fonts, A4 dimensions, colors, print rules
      document.ts            # document operations for editor actions
      format.ts              # entry, certification, and backup formatting
      image.ts               # browser photo compression
      links.ts               # contact links, inline links, image safety
      storage.ts             # draft storage, legacy migration, JSON validation
      download.ts            # JSON file download helper
      editor-layout.ts       # persisted editor/preview split bounds
      editor-preferences.ts  # desktop-notice and onboarding-tour flags
    site/
      branding.ts            # branding, author, and metadata defaults
      seo.ts                 # page metadata, JSON-LD, and robots.txt content
      llms.ts                # llms.txt markdown document
  pages/
    index.astro              # published CV at /
    about.astro              # About page at /about
    editor.astro             # draft editor at /editor
    robots.txt.ts            # robots.txt endpoint
    llms.txt.ts              # llms.txt endpoint
    404.astro                # custom not-found route
  styles/
    global.css               # Tailwind imports, theme tokens, fonts, print and motion fallbacks
  types/
    cv.ts                    # shared document, flow, date, sheet, and hook API types
    seo.ts                   # head metadata shape
packages/
  mcp/
    src/
      index.ts               # stdio MCP server and tool registration
      config.ts              # URLs, paths, and environment configuration
      cv-document.ts         # CV document types, blank starter, and validation
      draft-store.ts         # local draft file read/write and summary
      pdf.ts                 # headless Chrome/Edge PDF rendering
    package.json             # cv-proof-mcp package metadata and binary
    tsconfig.json
```

## Discoverability

- Every page includes a canonical URL, author metadata, Open Graph, Twitter Card, theme color, icons, web manifest, and JSON-LD.
- `/` uses `ProfilePage` structured data with the author as `Person` and credits the published resume snapshot.
- `/editor` uses `WebApplication` structured data crediting Dito Rifki Irawan (Caseinn).
- `/404` uses `noindex, follow` robots metadata.
- `/sitemap-index.xml` is generated by `@astrojs/sitemap` and excludes `/404`.
- `/robots.txt` allows crawlers and points to the sitemap index.
- `/llms.txt` describes the resume, the editor, local MCP server package, snapshot endpoint, publishing steps, and FAQ for AI agents.
- `SITE_URL` overrides the production origin used for canonical, sitemap, robots, and llms URLs.

## For Developers

- `src/lib/site/branding.ts` holds site branding, author, and URL constants.
- `src/lib/site/seo.ts` builds page metadata, JSON-LD, and robots.txt content.
- `src/lib/site/llms.ts` builds the `llms.txt` markdown document.
- `src/components/site/seo-head.astro` renders the document head.
- `src/layouts/base-layout.astro` composes the HTML shell and font preloads.
- `src/pages/index.astro`, `src/pages/about.astro`, `src/pages/editor.astro`, and `src/pages/404.astro` stay thin.
- `src/pages/robots.txt.ts` and `src/pages/llms.txt.ts` are prerendered endpoints.
- `packages/mcp/src/index.ts` registers the stdio MCP tools; `packages/mcp/src/pdf.ts` renders PDFs through the configured editor; `packages/mcp/src/draft-store.ts` manages the local draft file.
- `public/cv.json` is the published CV snapshot; `src/lib/cv/published.ts` fetches and validates it.
- `src/lib/cv/defaults.ts` contains the original template fallback, blank starter, and sample content.
- `src/lib/cv/flow.ts` handles flow units and A4 page packing, used by `src/components/cv/sheet/sheet.tsx`.
- `src/lib/cv/storage.ts` owns draft storage, legacy migration, and JSON validation.
- `src/styles/global.css` owns Tailwind imports, theme tokens, bundled TeX font faces, and the few global print and reduced-motion fallbacks. Editor chrome, sheet typography, A4 layout, public view, and print behavior live as Tailwind utilities in the components.

## Author

Built by Dito Rifki Irawan, online as Caseinn (GitHub: https://github.com/Caseinn, Instagram: https://instagram.com/ditorifkii, LinkedIn: https://linkedin.com/in/ditorifki).

## License

MIT — see [LICENSE](LICENSE).
