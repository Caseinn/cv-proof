import os from 'node:os';
import path from 'node:path';

/**
 * Default CV Proof site URL used when CV_PROOF_URL is not configured.
 */
export const DEFAULT_SITE_URL = 'https://cv.ditorifki.my.id';

/**
 * Browser localStorage key used by the CV Proof editor draft.
 */
export const DRAFT_STORAGE_KEY = 'online-cv:draft:v1';

/**
 * Browser localStorage key for the desktop recommendation dialog flag.
 */
export const DESKTOP_NOTICE_STORAGE_KEY = 'online-cv:desktop-notice:v1';

/**
 * Browser localStorage key for the onboarding tour flag.
 */
export const EDITOR_TOUR_STORAGE_KEY = 'online-cv:editor-tour:v1';

/**
 * Resolves the CV Proof site URL from the environment.
 *
 * @returns Normalized site URL without a trailing slash.
 */
export function getSiteUrl(): string {
	const raw = process.env.CV_PROOF_URL?.trim() || DEFAULT_SITE_URL;
	let parsed: URL;
	try {
		parsed = new URL(raw);
	} catch {
		throw new Error(`Invalid CV_PROOF_URL "${raw}". Use a full URL such as http://localhost:4321.`);
	}
	if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
		throw new Error(`CV_PROOF_URL must use http or https, received "${parsed.protocol}".`);
	}
	return parsed.href.replace(/\/+$/, '');
}

/**
 * Builds the editor route URL for the configured CV Proof site.
 *
 * @param siteUrl - Normalized site URL.
 * @returns Absolute editor URL.
 */
export function getEditorUrl(siteUrl: string): string {
	return new URL('/editor', `${siteUrl}/`).href;
}

/**
 * Resolves the local file path used to persist the MCP user's draft.
 *
 * @returns Absolute draft JSON file path.
 */
export function getDraftFilePath(): string {
	const configured = process.env.CV_PROOF_MCP_DRAFT_PATH?.trim();
	if (configured) {
		return path.resolve(configured);
	}
	return path.join(os.homedir(), '.cv-proof-mcp', 'draft.json');
}

/**
 * Resolves the directory where generated PDFs are saved by default.
 *
 * @returns Absolute output directory.
 */
export function getOutputDir(): string {
	const configured = process.env.CV_PROOF_OUTPUT_DIR?.trim();
	return path.resolve(configured || process.cwd());
}

/**
 * Builds a safe base filename from a CV owner's name.
 *
 * @param name - CV header name.
 * @returns Lowercase filename-safe slug.
 */
export function slugifyFileName(name: string): string {
	return name
		.normalize('NFKD')
		.replace(/[^\w\s-]/g, '')
		.trim()
		.toLowerCase()
		.replace(/[\s_-]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

/**
 * Resolves the PDF output path for a generated resume.
 *
 * @param requestedPath - Optional path supplied by the user or agent.
 * @param name - CV owner name used for the default filename.
 * @returns Absolute PDF output path.
 */
export function resolvePdfOutputPath(requestedPath: string | undefined, name: string): string {
	const trimmed = requestedPath?.trim();
	if (trimmed) {
		return path.isAbsolute(trimmed) ? path.normalize(trimmed) : path.resolve(getOutputDir(), trimmed);
	}
	const slug = slugifyFileName(name) || 'resume';
	return path.join(getOutputDir(), `cv-proof-${slug}.pdf`);
}
