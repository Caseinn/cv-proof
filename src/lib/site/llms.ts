import { buildAbsoluteUrl, resolveSiteOrigin } from './seo';
import {
	aboutDescription,
	aboutTitle,
	editorDescription,
	editorTitle,
	siteAuthor,
	siteAuthorUrl,
	siteDescription,
	siteHandle,
	siteInstagramHandle,
	siteInstagramUrl,
	siteLinkedinHandle,
	siteLinkedinUrl,
	siteName,
	siteTitle,
} from './branding';

/**
 * Builds the llms.txt markdown document describing the CV site for AI agents.
 *
 * @param origin - Absolute site origin.
 * @returns Markdown body following the llms.txt proposal.
 */
export function buildLlmsTxt(origin: string): string {
	const lines = [
		`# ${siteName}`,
		'',
		`> ${siteDescription}`,
		'',
		'## Overview',
		'',
		`- ${siteName} publishes the ATS-friendly A4 resume of ${siteAuthor} (${siteHandle}) and provides a browser-based editor for drafting CVs in the same style.`,
		`- ${siteTitle} is rendered from the published snapshot at \`/cv.json\` as true A4 pages, scaled to keep the same desktop layout on tablets and phones.`,
		`- ${editorTitle} lets visitors edit a draft in the browser, preview A4 pagination live, export JSON, and save a PDF through the print dialog.`,
		'- Drafts stay in browser storage, separate from the published CV at `/`, and never change it.',
		'- Repository and deployment access are the publishing permission; there is no login or backend.',
		'',
		'## Pages',
		'',
		`- [Resume](${buildAbsoluteUrl(origin, '/')}): Published CV snapshot of ${siteAuthor}, served from \`/cv.json\` and rendered as A4 pages.`,
		`- [CV Proof Editor](${buildAbsoluteUrl(origin, '/editor')}): ${editorDescription}`,
		`- [About](${buildAbsoluteUrl(origin, '/about')}): ${aboutDescription}`,
		'',
		'## About',
		'',
		`- ${aboutDescription}`,
		`- The About page title is "${aboutTitle}" and covers what the site provides, data sources, licensing, publishing, PDF export, and frequently asked questions.`,
		'',
		'## Local MCP Server',
		'',
		'- The npm package `cv-proof-mcp` is a local stdio MCP server for compatible AI agents. No clone is required for MCP users: run it directly in an MCP client with `npx -y cv-proof-mcp` or `bunx cv-proof-mcp`. It is not a hosted remote server.',
		'- NPM package: [cv-proof-mcp](https://www.npmjs.com/package/cv-proof-mcp). Source lives in `packages/mcp`; cloning is only needed for site development or changing the package itself.',
		'- Tools: `get_cv_schema`, `get_cv_draft`, `set_cv_draft`, `reset_cv_draft`, and `generate_pdf`.',
		'- Drafts persist locally at `~/.cv-proof-mcp/draft.json` by default (`CV_PROOF_MCP_DRAFT_PATH` overrides) and stay separate from `/`.',
		'- `generate_pdf` opens `CV_PROOF_URL` (default production site) at `/editor` in local headless Chrome or Edge, injects the draft, and writes an A4 PDF to the working directory or `CV_PROOF_OUTPUT_DIR`; `outputPath` overrides the destination.',
		'- Browser selection uses Chrome or Edge automatically, or can be overridden with `CV_PROOF_BROWSER_CHANNEL` or `CV_PROOF_BROWSER_EXECUTABLE_PATH`.',
		'- For package development only, run `cd packages/mcp && bun install && bun run build && node dist/index.js` after cloning the repository.',
		'- `generate_pdf` never publishes or changes `/cv.json` or `public/cv.json`.',
		'',
		'## Data',
		'',
		'- Published snapshot endpoint: `/cv.json`, containing build-time document content and layout config.',
		'- Snapshot fields: `version`, `data.header` (name, email, LinkedIn, website, summary, photo), `data.entries` (education, experience, organizations, certifications), `data.skills`, `data.customSkills`, `data.sectionTitles`, and `config` (font, size, spacing, margins, colors, section order).',
		'- Draft storage: browser localStorage under `online-cv:draft:v1`, with one-time migration from the legacy `online-cv:document:v1` key.',
		'- Published CV fallback: when `/cv.json` is missing or invalid, `/` renders the bundled original template instead.',
		'',
		'## Publishing',
		'',
		'- Open `/editor`, edit the draft, verify A4 pagination, then open **Data** and click **Export JSON**.',
		'- Replace `public/cv.json` with the exported file, then commit and deploy the site.',
		'',
		'## FAQ',
		'',
		'- What is CV Proof? The published ATS-friendly A4 resume of Dito Rifki Irawan, plus a browser-based CV editor in the same style.',
		'- Where do drafts live? In browser localStorage only; the site has no login or backend.',
		'- How do I publish a CV? Export JSON from the editor, replace `public/cv.json`, and deploy the site.',
		'- How do I get a PDF? Use **Save PDF** in the editor and choose **Save as PDF** in the print dialog.',
		'- Can an AI agent edit a CV and generate a PDF? Yes, through the npm package `cv-proof-mcp`, runnable with `npx -y cv-proof-mcp` or `bunx cv-proof-mcp` without cloning. It saves a local draft and renders the same A4 PDF in local headless Chrome or Edge without publishing to `/`.',
		'- Is the resume readable by applicant tracking systems? Yes, the sheet is real text and links, not an image.',
		'',
		'## Author',
		'',
		`- Built by ${siteAuthor}, online as ${siteHandle} (GitHub: ${siteAuthorUrl}).`,
		`- Instagram: ${siteInstagramUrl} (${siteInstagramHandle}).`,
		`- LinkedIn: ${siteLinkedinUrl} (${siteLinkedinHandle}).`,
		'- The About and 404 pages include footer links to these social profiles.',
		'',
		'## Optional',
		'',
		`- [Sitemap](${buildAbsoluteUrl(origin, '/sitemap-index.xml')})`,
		`- [Robots](${buildAbsoluteUrl(origin, '/robots.txt')})`,
		'',
	];

	return lines.join('\n');
}

/**
 * Creates the llms.txt response for AI agents.
 *
 * @param site - Site URL configured through Astro, if any.
 * @returns Markdown HTTP response.
 */
export function createLlmsResponse(site: URL | undefined): Response {
	return new Response(buildLlmsTxt(resolveSiteOrigin(site)), {
		headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
	});
}
