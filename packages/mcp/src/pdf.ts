import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium, type Browser, type LaunchOptions, type Page } from 'playwright-core';
import type { CvDocument } from './cv-document.js';
import { DESKTOP_NOTICE_STORAGE_KEY, DRAFT_STORAGE_KEY, EDITOR_TOUR_STORAGE_KEY } from './config.js';

/**
 * Options for rendering the current CV draft to an A4 PDF.
 */
export interface PdfGenerationOptions {
	/** Validated CV document to inject into the editor. */
	document: CvDocument;
	/** Absolute URL of the CV Proof editor page. */
	editorUrl: string;
	/** Absolute output path for the generated PDF. */
	outputPath: string;
}

/**
 * Details about the generated PDF.
 */
export interface PdfGenerationResult {
	/** Absolute path to the written PDF file. */
	outputPath: string;
	/** Number of A4 pages reported by the editor. */
	pages: number;
	/** File size in bytes. */
	bytes: number;
}

function getBrowserLaunchCandidates(): LaunchOptions[] {
	const candidates: LaunchOptions[] = [];
	const executablePath = process.env.CV_PROOF_BROWSER_EXECUTABLE_PATH?.trim();
	if (executablePath) {
		candidates.push({ headless: true, executablePath });
	}
	const channel = process.env.CV_PROOF_BROWSER_CHANNEL?.trim();
	if (channel) {
		candidates.push({ headless: true, channel });
	} else {
		candidates.push({ headless: true, channel: 'chrome' });
		candidates.push({ headless: true, channel: 'msedge' });
	}
	candidates.push({ headless: true });
	return candidates;
}

async function launchBrowser(): Promise<Browser> {
	const errors: string[] = [];
	for (const options of getBrowserLaunchCandidates()) {
		try {
			return await chromium.launch(options);
		} catch (error) {
			const label = options.executablePath
				? options.executablePath
				: options.channel
					? `channel ${options.channel}`
					: 'bundled Chromium';
			errors.push(`${label}: ${error instanceof Error ? error.message.split('\n')[0] : String(error)}`);
		}
	}
	throw new Error(
		[
			'Could not launch a Chromium browser for PDF generation.',
			'Install Google Chrome or Microsoft Edge, or set CV_PROOF_BROWSER_EXECUTABLE_PATH to a Chromium-based browser.',
			...errors,
		].join('\n'),
	);
}

async function waitForEditor(
	cvDocument: CvDocument,
	editorUrl: string,
): Promise<{ browser: Browser; page: Page }> {
	const browser = await launchBrowser();
	try {
		const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
		const page = await context.newPage();
		const draftJson = JSON.stringify(cvDocument);
		await page.addInitScript(
			({ draft, draftKey, tourKey, noticeKey }) => {
				try {
					window.localStorage.setItem(draftKey, draft);
					window.localStorage.removeItem('online-cv:document:v1');
					window.localStorage.setItem(tourKey, '1');
					window.localStorage.setItem(noticeKey, '1');
				} catch {
					return;
				}
			},
			{
				draft: draftJson,
				draftKey: DRAFT_STORAGE_KEY,
				tourKey: EDITOR_TOUR_STORAGE_KEY,
				noticeKey: DESKTOP_NOTICE_STORAGE_KEY,
			},
		);
		const response = await page.goto(editorUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
		if (response && !response.ok()) {
			throw new Error(`Editor page returned HTTP ${response.status()} at ${editorUrl}.`);
		}
		await page.waitForSelector('section[aria-label="Resume Preview"]', { timeout: 30000 });
		await page.evaluate(() => document.fonts.ready);
		const stateHandle = await page.waitForFunction(
			() => {
				if (document.body.innerText.includes('Your CV Is Empty')) {
					return 'empty';
				}
				return document.querySelector('section[aria-label="Resume Preview"] article[aria-label*="page 1 of"]')
					? 'ready'
					: false;
			},
			undefined,
			{ timeout: 30000 },
		);
		const state = await stateHandle.jsonValue();
		if (state === 'empty') {
			throw new Error(
				'The CV draft is empty. Add a name, summary, or at least one entry with set_cv_draft before generating a PDF.',
			);
		}
		return { browser, page };
	} catch (error) {
		await browser.close().catch(() => undefined);
		throw error;
	}
}

/**
 * Renders a CV document through the CV Proof editor and writes an A4 PDF locally.
 *
 * @param options - Document, editor URL, and output path.
 * @returns Generated PDF path, page count, and byte size.
 */
export async function generateCvPdf(options: PdfGenerationOptions): Promise<PdfGenerationResult> {
	await fs.mkdir(path.dirname(options.outputPath), { recursive: true });
	const { browser, page } = await waitForEditor(options.document, options.editorUrl);
	try {
		const pages = await page
			.locator('section[aria-label="Resume Preview"] article[aria-label*="page "]')
			.count();
		await page.emulateMedia({ media: 'print' });
		await page.evaluate(() => document.fonts.ready);
		const pdf = await page.pdf({
			path: options.outputPath,
			preferCSSPageSize: true,
			printBackground: true,
		});
		const stat = await fs.stat(options.outputPath);
		return {
			outputPath: options.outputPath,
			pages,
			bytes: stat.size || pdf.length,
		};
	} finally {
		await browser.close().catch(() => undefined);
	}
}
