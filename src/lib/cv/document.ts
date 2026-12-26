import type {
	CvConfig,
	CvCustomSection,
	CvData,
	CvDocument,
	CvEntry,
	CvEntrySectionId,
	CvHeader,
	CvSectionId,
	CvSectionKind,
	MoveDirection,
	SkillRow,
} from '@/types/cv';
import { DEFAULT_CV_CONFIG } from '@/lib/cv/defaults';
import { getSectionDefinition, moveSectionInOrder } from '@/lib/cv/sections';

function createId(prefix: string): string {
	if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
		return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
	}
	return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function moveById<T extends { id: string }>(items: T[], id: string, direction: MoveDirection): T[] {
	const index = items.findIndex((item) => item.id === id);
	const target = direction === 'up' ? index - 1 : index + 1;
	if (index < 0 || target < 0 || target >= items.length) {
		return items;
	}
	const next = [...items];
	[next[index], next[target]] = [next[target], next[index]];
	return next;
}

function createBlankEntry(section: CvEntrySectionId, supportsBullets: boolean): CvEntry {
	return {
		id: createId(section),
		organization: '',
		location: '',
		period: '',
		startDate: '',
		endDate: '',
		isPresent: false,
		role: '',
		gpa: '',
		intro: '',
		bullets: supportsBullets ? [''] : [],
		url: '',
	};
}

function withEntries(data: CvData, section: CvEntrySectionId, entries: CvEntry[]): CvData {
	return {
		...data,
		entries: { ...data.entries, [section]: entries },
	};
}

function withSkillRows(data: CvData, section: CvSectionId, rows: SkillRow[]): CvData {
	if (section === 'skills') {
		return { ...data, skills: rows };
	}
	return {
		...data,
		customSkills: { ...data.customSkills, [section]: rows },
	};
}

function getSkillRows(data: CvData, section: CvSectionId): SkillRow[] {
	if (section === 'skills') {
		return data.skills;
	}
	return data.customSkills[section] ?? [];
}

/**
 * Merges header fields into a document.
 *
 * @param document - Source document.
 * @param patch - Header fields to replace.
 * @returns Updated document.
 */
export function updateHeader(document: CvDocument, patch: Partial<CvHeader>): CvDocument {
	return {
		...document,
		data: { ...document.data, header: { ...document.data.header, ...patch } },
	};
}

/**
 * Merges design settings into a document.
 *
 * @param document - Source document.
 * @param patch - Config fields to replace.
 * @returns Updated document.
 */
export function updateConfig(document: CvDocument, patch: Partial<CvConfig>): CvDocument {
	return {
		...document,
		config: { ...document.config, ...patch },
	};
}

/**
 * Restores design defaults while preserving content, ordering, and visibility.
 *
 * @param document - Source document.
 * @returns Document with template design settings.
 */
export function resetDesign(document: CvDocument): CvDocument {
	const defaults = DEFAULT_CV_CONFIG;
	return {
		...document,
		config: {
			...document.config,
			fontKey: defaults.fontKey,
			fontSize: defaults.fontSize,
			lineHeight: defaults.lineHeight,
			linkColor: defaults.linkColor,
			marginX: defaults.marginX,
			marginY: defaults.marginY,
			showPhoto: defaults.showPhoto,
			uppercaseHeadings: defaults.uppercaseHeadings,
			justifyText: defaults.justifyText,
		},
	};
}

/**
 * Sets the heading text of a section.
 *
 * @param document - Source document.
 * @param section - Section identifier.
 * @param title - New heading text.
 * @returns Updated document.
 */
export function updateSectionTitle(document: CvDocument, section: CvSectionId, title: string): CvDocument {
	return {
		...document,
		data: {
			...document.data,
			sectionTitles: { ...document.data.sectionTitles, [section]: title },
		},
	};
}

/**
 * Merges fields into one entry.
 *
 * @param document - Source document.
 * @param section - Section that owns the entry.
 * @param entryId - Entry identifier.
 * @param patch - Entry fields to replace.
 * @returns Updated document.
 */
export function updateEntry(
	document: CvDocument,
	section: CvEntrySectionId,
	entryId: string,
	patch: Partial<CvEntry>,
): CvDocument {
	const entries = (document.data.entries[section] ?? []).map((entry) =>
		entry.id === entryId ? { ...entry, ...patch } : entry,
	);
	return { ...document, data: withEntries(document.data, section, entries) };
}

/**
 * Appends a blank entry to a section.
 *
 * @param document - Source document.
 * @param section - Section that receives the entry.
 * @returns Updated document.
 */
export function addEntry(document: CvDocument, section: CvEntrySectionId): CvDocument {
	const definition = getSectionDefinition(document.config, section);
	const entries = [...(document.data.entries[section] ?? []), createBlankEntry(section, definition.bullets)];
	return { ...document, data: withEntries(document.data, section, entries) };
}

/**
 * Removes one entry from a section.
 *
 * @param document - Source document.
 * @param section - Section that owns the entry.
 * @param entryId - Entry identifier.
 * @returns Updated document.
 */
export function removeEntry(document: CvDocument, section: CvEntrySectionId, entryId: string): CvDocument {
	const entries = (document.data.entries[section] ?? []).filter((entry) => entry.id !== entryId);
	return { ...document, data: withEntries(document.data, section, entries) };
}

/**
 * Moves an entry one position within its section.
 *
 * @param document - Source document.
 * @param section - Section that owns the entry.
 * @param entryId - Entry identifier.
 * @param direction - Direction to move.
 * @returns Updated document.
 */
export function moveEntry(
	document: CvDocument,
	section: CvEntrySectionId,
	entryId: string,
	direction: MoveDirection,
): CvDocument {
	const entries = moveById(document.data.entries[section] ?? [], entryId, direction);
	return { ...document, data: withEntries(document.data, section, entries) };
}

/**
 * Merges fields into one skill row.
 *
 * @param document - Source document.
 * @param section - Section that owns the row.
 * @param rowId - Skill row identifier.
 * @param patch - Skill row fields to replace.
 * @returns Updated document.
 */
export function updateSkillRow(
	document: CvDocument,
	section: CvSectionId,
	rowId: string,
	patch: Partial<SkillRow>,
): CvDocument {
	const skills = getSkillRows(document.data, section).map((row) =>
		row.id === rowId ? { ...row, ...patch } : row,
	);
	return { ...document, data: withSkillRows(document.data, section, skills) };
}

/**
 * Appends a blank skill row to a section.
 *
 * @param document - Source document.
 * @param section - Section that receives the row.
 * @returns Updated document.
 */
export function addSkillRow(document: CvDocument, section: CvSectionId): CvDocument {
	const row: SkillRow = { id: createId('skill'), label: '', value: '' };
	const skills = [...getSkillRows(document.data, section), row];
	return { ...document, data: withSkillRows(document.data, section, skills) };
}

/**
 * Removes one skill row from a section.
 *
 * @param document - Source document.
 * @param section - Section that owns the row.
 * @param rowId - Skill row identifier.
 * @returns Updated document.
 */
export function removeSkillRow(document: CvDocument, section: CvSectionId, rowId: string): CvDocument {
	const skills = getSkillRows(document.data, section).filter((row) => row.id !== rowId);
	return { ...document, data: withSkillRows(document.data, section, skills) };
}

/**
 * Moves a skill row one position within its section.
 *
 * @param document - Source document.
 * @param section - Section that owns the row.
 * @param rowId - Skill row identifier.
 * @param direction - Direction to move.
 * @returns Updated document.
 */
export function moveSkillRow(
	document: CvDocument,
	section: CvSectionId,
	rowId: string,
	direction: MoveDirection,
): CvDocument {
	const skills = moveById(getSkillRows(document.data, section), rowId, direction);
	return { ...document, data: withSkillRows(document.data, section, skills) };
}

/**
 * Adds a custom section to the document.
 *
 * @param document - Source document.
 * @param title - Section title shown on the sheet.
 * @param kind - Layout used to edit and render the section.
 * @returns Updated document.
 */
export function addSection(document: CvDocument, title: string, kind: CvSectionKind): CvDocument {
	const id = createId('section');
	const custom: CvCustomSection = { id, kind };
	const sectionTitle = title.trim() || 'Untitled Section';
	return {
		...document,
		data: {
			...document.data,
			entries: kind === 'entries' ? { ...document.data.entries, [id]: [] } : document.data.entries,
			customSkills:
				kind === 'skills' ? { ...document.data.customSkills, [id]: [] } : document.data.customSkills,
			sectionTitles: { ...document.data.sectionTitles, [id]: sectionTitle },
		},
		config: {
			...document.config,
			customSections: [...document.config.customSections, custom],
			sectionOrder: [...document.config.sectionOrder, id],
		},
	};
}

/**
 * Permanently removes a section and everything inside it.
 *
 * @param document - Source document.
 * @param section - Section identifier.
 * @returns Updated document.
 */
export function removeSection(document: CvDocument, section: CvSectionId): CvDocument {
	const entries = { ...document.data.entries };
	const customSkills = { ...document.data.customSkills };
	const sectionTitles = { ...document.data.sectionTitles };
	delete entries[section];
	delete customSkills[section];
	delete sectionTitles[section];
	const config = document.config;
	return {
		...document,
		data: {
			...document.data,
			entries,
			skills: section === 'skills' ? [] : document.data.skills,
			customSkills,
			sectionTitles,
		},
		config: {
			...config,
			customSections: config.customSections.filter((item) => item.id !== section),
			sectionOrder: config.sectionOrder.filter((item) => item !== section),
			hiddenSections: config.hiddenSections.filter((item) => item !== section),
		},
	};
}

/**
 * Moves a section in the display order.
 *
 * @param document - Source document.
 * @param section - Section identifier.
 * @param direction - Direction to move.
 * @returns Updated document.
 */
export function moveSection(
	document: CvDocument,
	section: CvSectionId,
	direction: MoveDirection,
): CvDocument {
	const sectionOrder = moveSectionInOrder(document.config.sectionOrder, section, direction);
	return { ...document, config: { ...document.config, sectionOrder } };
}

/**
 * Toggles visibility for a section.
 *
 * @param document - Source document.
 * @param section - Section identifier.
 * @returns Updated document.
 */
export function toggleSection(document: CvDocument, section: CvSectionId): CvDocument {
	const hidden = document.config.hiddenSections.includes(section)
		? document.config.hiddenSections.filter((item) => item !== section)
		: [...document.config.hiddenSections, section];
	return { ...document, config: { ...document.config, hiddenSections: hidden } };
}
