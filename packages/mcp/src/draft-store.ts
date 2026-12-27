import fs from 'node:fs';
import path from 'node:path';
import type { CvDocument } from './cv-document.js';
import { createBlankDocument, parseCvDocument } from './cv-document.js';
import { getDraftFilePath } from './config.js';

/**
 * Summary of the content stored in the current draft.
 */
export interface CvDraftSummary {
	name: string;
	entries: number;
	skills: number;
	sections: number;
}

/**
 * Loads the persisted MCP draft from disk, falling back to a blank document.
 *
 * @returns Normalized CV document.
 */
export function loadDraft(): CvDocument {
	const filePath = getDraftFilePath();
	try {
		const raw = fs.readFileSync(filePath, 'utf8');
		const parsed = parseCvDocument(raw);
		if (parsed) {
			return parsed;
		}
	} catch {
		return createBlankDocument();
	}
	return createBlankDocument();
}

/**
 * Validates and saves a CV document to the local MCP draft file.
 *
 * @param input - Raw document supplied by the agent.
 * @returns Normalized document and its saved path.
 */
export function saveDraft(input: unknown): { document: CvDocument; path: string } {
	const parsed = parseCvDocument(input);
	if (!parsed) {
		throw new Error('Invalid CV document. Provide an object with version, data, and config.');
	}
	const filePath = getDraftFilePath();
	fs.mkdirSync(path.dirname(filePath), { recursive: true });
	fs.writeFileSync(filePath, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8');
	return { document: parsed, path: filePath };
}

/**
 * Counts the main content groups in a CV document.
 *
 * @param document - Normalized CV document.
 * @returns Draft summary used in tool responses.
 */
export function summarizeDraft(document: CvDocument): CvDraftSummary {
	const entries = Object.values(document.data.entries).reduce((total, list) => total + list.length, 0);
	const skillRows =
		document.data.skills.length +
		Object.values(document.data.customSkills).reduce((total, list) => total + list.length, 0);
	return {
		name: document.data.header.name.trim() || 'Untitled CV',
		entries,
		skills: skillRows,
		sections: document.config.sectionOrder.length,
	};
}
