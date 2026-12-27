#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod/v4';
import {
	DEFAULT_SECTION_ORDER,
	DEFAULT_SECTION_TITLES,
	createBlankDocument,
	type CvDocument,
} from './cv-document.js';
import {
	DRAFT_STORAGE_KEY,
	getDraftFilePath,
	getEditorUrl,
	getOutputDir,
	getSiteUrl,
	resolvePdfOutputPath,
} from './config.js';
import { loadDraft, saveDraft, summarizeDraft } from './draft-store.js';
import { generateCvPdf } from './pdf.js';

const PACKAGE_NAME = 'cv-proof-mcp';
const PACKAGE_VERSION = '0.1.0';

const EXAMPLE_ENTRY = {
	id: 'experience-example',
	organization: 'Example Company',
	location: 'Jakarta, Indonesia',
	period: 'Jan 2025 - Present',
	startDate: '',
	endDate: '',
	isPresent: false,
	role: 'Software Engineer',
	gpa: '',
	intro: 'Short context line shown above the bullets.',
	bullets: ['Describe an outcome or contribution in one sentence.'],
	url: '',
};

function textResult(value: unknown, isError = false) {
	const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
	return {
		content: [{ type: 'text' as const, text }],
		...(isError ? { isError: true } : {}),
	};
}

function errorResult(error: unknown) {
	const message = error instanceof Error ? error.message : String(error);
	return textResult({ error: message }, true);
}

function createServer(): McpServer {
	const server = new McpServer({ name: PACKAGE_NAME, version: PACKAGE_VERSION });

	server.registerTool(
		'get_cv_schema',
		{
			description:
				'Return the CV document shape, blank template, example entry, configured editor URL, and local paths. Call this before authoring a CV.',
			inputSchema: z.object({}),
		},
		async () => {
			try {
				const siteUrl = getSiteUrl();
				return textResult({
					siteUrl,
					editorUrl: getEditorUrl(siteUrl),
					draftPath: getDraftFilePath(),
					outputDir: getOutputDir(),
					draftStorageKey: DRAFT_STORAGE_KEY,
					sectionOrder: DEFAULT_SECTION_ORDER,
					sectionTitles: DEFAULT_SECTION_TITLES,
					blankDocument: createBlankDocument(),
					exampleEntry: EXAMPLE_ENTRY,
					notes: [
						'Fetch the current draft with get_cv_draft, edit the document JSON, then save it with set_cv_draft.',
						'Use period for display dates such as "Jan 2025 - Present", or structured startDate/endDate in YYYY-MM plus isPresent.',
						'Entries belong in data.entries by section id: education, experience, organizations, certifications, or a custom section id.',
						'Skills use data.skills as label/value rows; custom skill sections use data.customSkills[keyed by section id].',
						'Keep config.showPhoto true if a photo URL or data URL is supplied; otherwise it stays hidden.',
						'Use generate_pdf after saving the draft. The PDF is rendered by the configured CV Proof editor in a local headless Chrome or Edge.',
					],
				});
			} catch (error) {
				return errorResult(error);
			}
		},
	);

	server.registerTool(
		'get_cv_draft',
		{
			description:
				'Return the current saved MCP draft, its summary, the configured editor URL, and local draft/output paths.',
			inputSchema: z.object({}),
		},
		async () => {
			try {
				const siteUrl = getSiteUrl();
				const document = loadDraft();
				return textResult({
					summary: summarizeDraft(document),
					draftPath: getDraftFilePath(),
					outputDir: getOutputDir(),
					editorUrl: getEditorUrl(siteUrl),
					document,
				});
			} catch (error) {
				return errorResult(error);
			}
		},
	);

	server.registerTool(
		'set_cv_draft',
		{
			description:
				'Validate and replace the current MCP draft with a complete CV document. Fetch get_cv_draft or get_cv_schema first and edit that JSON.',
			inputSchema: z.object({
				document: z
					.record(z.string(), z.unknown())
					.describe('Complete CV document with version, data, and config objects.'),
			}),
		},
		async ({ document }) => {
			try {
				const saved = saveDraft(document);
				return textResult({
					message: 'CV draft saved. Use generate_pdf to create the A4 PDF.',
					summary: summarizeDraft(saved.document),
					draftPath: saved.path,
					config: saved.document.config,
				});
			} catch (error) {
				return errorResult(error);
			}
		},
	);

	server.registerTool(
		'reset_cv_draft',
		{
			description: 'Replace the current MCP draft with the blank CV starter.',
			inputSchema: z.object({}),
		},
		async () => {
			try {
				const saved = saveDraft(createBlankDocument());
				return textResult({
					message: 'Draft reset to a blank CV.',
					summary: summarizeDraft(saved.document),
					draftPath: saved.path,
				});
			} catch (error) {
				return errorResult(error);
			}
		},
	);

	server.registerTool(
		'generate_pdf',
		{
			description:
				'Generate an A4 PDF from the saved draft by opening the configured CV Proof editor in local headless Chrome or Edge. Returns the PDF path, page count, and size.',
			inputSchema: z.object({
				outputPath: z
					.string()
					.optional()
					.describe(
						'Optional PDF path. Relative paths resolve inside the output directory; defaults to cv-proof-<name>.pdf.',
					),
			}),
		},
		async ({ outputPath }) => {
			try {
				const siteUrl = getSiteUrl();
				const document: CvDocument = loadDraft();
				const pdfPath = resolvePdfOutputPath(outputPath, document.data.header.name);
				const result = await generateCvPdf({
					document,
					editorUrl: getEditorUrl(siteUrl),
					outputPath: pdfPath,
				});
				return textResult({
					message: 'PDF generated.',
					...result,
					editorUrl: getEditorUrl(siteUrl),
					summary: summarizeDraft(document),
				});
			} catch (error) {
				return errorResult(error);
			}
		},
	);

	return server;
}

function startServer(): void {
	serveStdio(createServer);
	process.stderr.write(`${PACKAGE_NAME} ${PACKAGE_VERSION} listening on stdio\n`);
}

startServer();
