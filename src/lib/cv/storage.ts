import type {
	CvConfig,
	CvCustomSection,
	CvDocument,
	CvEntry,
	CvEntrySectionId,
	CvHeader,
	CvSectionKind,
	FontKey,
	SkillRow,
} from '@/types/cv';
import { DEFAULT_CV_CONFIG, DEFAULT_CV_DATA } from '@/lib/cv/defaults';
import {
	DEFAULT_SECTION_ORDER,
	DEFAULT_SECTION_TITLES,
	isBuiltInSectionId,
	splitEducationRole,
} from '@/lib/cv/sections';
import { FONT_OPTIONS, normalizeHexColor } from '@/lib/cv/design';
import { formatDateRange, isStoredDate, parsePeriodText } from '@/lib/cv/dates';

/**
 * Local storage key that holds the current editor draft.
 */
export const CV_DRAFT_STORAGE_KEY = 'online-cv:draft:v1';

/**
 * Legacy local storage key used for one-time migration into the draft key.
 */
export const CV_LEGACY_STORAGE_KEY = 'online-cv:document:v1';

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(value: unknown, fallback: string): string {
	return typeof value === 'string' ? value : fallback;
}

function readBoolean(value: unknown, fallback: boolean): boolean {
	return typeof value === 'boolean' ? value : fallback;
}

function readNumber(value: unknown, fallback: number, min: number, max: number): number {
	if (typeof value !== 'number' || !Number.isFinite(value)) {
		return fallback;
	}
	return Math.min(max, Math.max(min, value));
}

function readBullets(value: unknown): string[] {
	if (!Array.isArray(value)) {
		return [];
	}
	return value.filter((item): item is string => typeof item === 'string');
}

function claimId(raw: unknown, prefix: string, used: Set<string>): string {
	if (typeof raw === 'string' && raw.trim() && !used.has(raw)) {
		used.add(raw);
		return raw;
	}
	let index = used.size + 1;
	let id = `${prefix}-${index}`;
	while (used.has(id)) {
		index += 1;
		id = `${prefix}-${index}`;
	}
	used.add(id);
	return id;
}

function normalizeEntry(
	raw: Record<string, unknown>,
	section: CvEntrySectionId,
	supportsBullets: boolean,
	used: Set<string>,
): CvEntry {
	const rawRole = readString(raw.role, '');
	const hasStoredGpa = typeof raw.gpa === 'string';
	const separated =
		section === 'education' && !hasStoredGpa
			? splitEducationRole(rawRole)
			: { role: rawRole, gpa: hasStoredGpa ? readString(raw.gpa, '') : '' };
	const rawPeriod = readString(raw.period, '');
	const hasStructuredFields =
		raw.startDate !== undefined || raw.endDate !== undefined || raw.isPresent !== undefined;
	let startDate = typeof raw.startDate === 'string' && isStoredDate(raw.startDate) ? raw.startDate : '';
	let endDate = typeof raw.endDate === 'string' && isStoredDate(raw.endDate) ? raw.endDate : '';
	let isPresent = typeof raw.isPresent === 'boolean' ? raw.isPresent : false;
	let period = rawPeriod;
	if (!hasStructuredFields) {
		const parsed = parsePeriodText(rawPeriod);
		if (parsed) {
			startDate = parsed.startDate;
			endDate = parsed.endDate;
			isPresent = parsed.isPresent;
			period = formatDateRange(startDate, endDate, isPresent);
		}
	} else if (isStoredDate(startDate) || isStoredDate(endDate) || isPresent) {
		period = formatDateRange(startDate, endDate, isPresent);
	}
	if (section === 'certifications') {
		isPresent = false;
		if (isStoredDate(startDate) || isStoredDate(endDate)) {
			period = formatDateRange(startDate, endDate, false);
		}
	}
	return {
		id: claimId(raw.id, section, used),
		organization: readString(raw.organization, ''),
		location: readString(raw.location, ''),
		period,
		startDate,
		endDate,
		isPresent,
		role: separated.role,
		gpa: separated.gpa,
		intro: readString(raw.intro, ''),
		bullets: supportsBullets ? readBullets(raw.bullets) : [],
		url: readString(raw.url, ''),
	};
}

function normalizeEntries(
	raw: unknown,
	fallback: CvEntry[],
	section: CvEntrySectionId,
	supportsBullets: boolean,
): CvEntry[] {
	if (!Array.isArray(raw)) {
		return structuredClone(fallback);
	}
	const used = new Set<string>();
	return raw
		.filter((item): item is Record<string, unknown> => isRecord(item))
		.map((item) => normalizeEntry(item, section, supportsBullets, used));
}

function normalizeSkills(raw: unknown, fallback: SkillRow[]): SkillRow[] {
	if (!Array.isArray(raw)) {
		return structuredClone(fallback);
	}
	const used = new Set<string>();
	return raw
		.filter((item): item is Record<string, unknown> => isRecord(item))
		.map((item) => ({
			id: claimId(item.id, 'skill', used),
			label: readString(item.label, ''),
			value: readString(item.value, ''),
		}));
}

function normalizeHeader(raw: unknown): CvHeader {
	const fallback = DEFAULT_CV_DATA.header;
	if (!isRecord(raw)) {
		return structuredClone(fallback);
	}
	return {
		name: readString(raw.name, fallback.name),
		email: readString(raw.email, fallback.email),
		linkedin: readString(raw.linkedin, fallback.linkedin),
		website: readString(raw.website, fallback.website),
		summary: readString(raw.summary, fallback.summary),
		photo: readString(raw.photo, fallback.photo),
	};
}

function normalizeCustomSections(raw: unknown): CvCustomSection[] {
	if (!Array.isArray(raw)) {
		return [];
	}
	const used = new Set<string>();
	const sections: CvCustomSection[] = [];
	for (const item of raw) {
		if (!isRecord(item) || typeof item.id !== 'string') {
			continue;
		}
		const id = item.id.trim();
		if (!id || isBuiltInSectionId(id) || used.has(id)) {
			continue;
		}
		const kind: CvSectionKind = item.kind === 'skills' ? 'skills' : 'entries';
		used.add(id);
		sections.push({ id, kind });
	}
	return sections;
}

function normalizeSectionTitles(raw: unknown, customSections: CvCustomSection[]): Record<string, string> {
	const titles: Record<string, string> = {};
	if (isRecord(raw)) {
		for (const [key, value] of Object.entries(raw)) {
			if (typeof value === 'string') {
				titles[key] = value;
			}
		}
	}
	for (const section of DEFAULT_SECTION_ORDER) {
		if (!(section in titles)) {
			titles[section] = DEFAULT_SECTION_TITLES[section];
		}
	}
	for (const custom of customSections) {
		if (!(custom.id in titles)) {
			titles[custom.id] = 'Untitled Section';
		}
	}
	return titles;
}

function normalizeConfig(raw: unknown): CvConfig {
	const fallback = DEFAULT_CV_CONFIG;
	const record = isRecord(raw) ? raw : {};
	const fontKey =
		typeof record.fontKey === 'string' && FONT_OPTIONS.some((option) => option.key === record.fontKey)
			? (record.fontKey as FontKey)
			: fallback.fontKey;
	const customSections = normalizeCustomSections(record.customSections);
	const customIds = customSections.map((item) => item.id);
	const known = new Set<string>([...DEFAULT_SECTION_ORDER, ...customIds]);
	const rawOrder = Array.isArray(record.sectionOrder)
		? record.sectionOrder.filter((item): item is string => typeof item === 'string' && known.has(item))
		: null;
	const sectionOrder = rawOrder ? Array.from(new Set(rawOrder)) : [...DEFAULT_SECTION_ORDER, ...customIds];
	for (const id of customIds) {
		if (!sectionOrder.includes(id)) {
			sectionOrder.push(id);
		}
	}
	const rawHidden = Array.isArray(record.hiddenSections)
		? record.hiddenSections.filter((item): item is string => typeof item === 'string' && known.has(item))
		: fallback.hiddenSections;
	return {
		fontKey,
		fontSize: readNumber(record.fontSize, fallback.fontSize, 8, 16),
		lineHeight: readNumber(record.lineHeight, fallback.lineHeight, 1, 1.8),
		linkColor:
			typeof record.linkColor === 'string'
				? normalizeHexColor(record.linkColor, fallback.linkColor)
				: fallback.linkColor,
		marginX: readNumber(record.marginX, fallback.marginX, 0.25, 1.5),
		marginY: readNumber(record.marginY, fallback.marginY, 0.25, 1.5),
		showPhoto: readBoolean(record.showPhoto, fallback.showPhoto),
		uppercaseHeadings: readBoolean(record.uppercaseHeadings, fallback.uppercaseHeadings),
		justifyText: readBoolean(record.justifyText, fallback.justifyText),
		customSections,
		sectionOrder,
		hiddenSections: Array.from(new Set(rawHidden)),
	};
}

/**
 * Validates and normalizes a stored or imported CV document.
 *
 * @param input - Parsed JSON value or raw JSON text.
 * @returns Normalized document, or null when the shape is not a CV document.
 */
export function parseCvDocument(input: unknown): CvDocument | null {
	let raw: unknown = input;
	if (typeof input === 'string') {
		try {
			raw = JSON.parse(input.replace(/^\uFEFF/, '')) as unknown;
		} catch {
			return null;
		}
	}
	if (!isRecord(raw) || !isRecord(raw.data) || !isRecord(raw.config)) {
		return null;
	}
	const data = raw.data;
	const config = normalizeConfig(raw.config);
	const entriesSource = isRecord(data.entries) ? data.entries : {};
	const customSkillsSource = isRecord(data.customSkills) ? data.customSkills : {};
	const fallbackEntries = (section: CvEntrySectionId): CvEntry[] =>
		config.sectionOrder.includes(section) ? DEFAULT_CV_DATA.entries[section] : [];
	const entries: Record<string, CvEntry[]> = {
		education: normalizeEntries(entriesSource.education, fallbackEntries('education'), 'education', true),
		experience: normalizeEntries(entriesSource.experience, fallbackEntries('experience'), 'experience', true),
		organizations: normalizeEntries(
			entriesSource.organizations,
			fallbackEntries('organizations'),
			'organizations',
			true,
		),
		certifications: normalizeEntries(
			entriesSource.certifications,
			fallbackEntries('certifications'),
			'certifications',
			false,
		),
	};
	const customSkills: Record<string, SkillRow[]> = {};
	for (const custom of config.customSections) {
		if (custom.kind === 'entries') {
			entries[custom.id] = normalizeEntries(entriesSource[custom.id], [], custom.id, true);
		} else {
			customSkills[custom.id] = normalizeSkills(customSkillsSource[custom.id], []);
		}
	}
	return {
		version: 1,
		data: {
			header: normalizeHeader(data.header),
			entries,
			skills: normalizeSkills(
				data.skills,
				config.sectionOrder.includes('skills') ? DEFAULT_CV_DATA.skills : [],
			),
			customSkills,
			sectionTitles: normalizeSectionTitles(data.sectionTitles, config.customSections),
		},
		config,
	};
}

/**
 * Loads the editor draft from browser local storage, migrating the legacy key once.
 *
 * @returns Draft document, or null when missing or unreadable.
 */
export function readDraftDocument(): CvDocument | null {
	if (typeof window === 'undefined') {
		return null;
	}
	try {
		const draftRaw = window.localStorage.getItem(CV_DRAFT_STORAGE_KEY);
		if (draftRaw) {
			const draft = parseCvDocument(draftRaw);
			if (draft) {
				try {
					window.localStorage.removeItem(CV_LEGACY_STORAGE_KEY);
				} catch {
					return draft;
				}
				return draft;
			}
		}
		const legacyRaw = window.localStorage.getItem(CV_LEGACY_STORAGE_KEY);
		if (!legacyRaw) {
			return null;
		}
		const legacy = parseCvDocument(legacyRaw);
		if (!legacy) {
			return null;
		}
		try {
			window.localStorage.setItem(CV_DRAFT_STORAGE_KEY, JSON.stringify(legacy));
			window.localStorage.removeItem(CV_LEGACY_STORAGE_KEY);
		} catch {
			return legacy;
		}
		return legacy;
	} catch {
		return null;
	}
}

/**
 * Persists the editor draft in browser local storage.
 *
 * @param document - Draft document to save.
 * @returns True when the write succeeded.
 */
export function writeDraftDocument(document: CvDocument): boolean {
	if (typeof window === 'undefined') {
		return false;
	}
	try {
		window.localStorage.setItem(CV_DRAFT_STORAGE_KEY, JSON.stringify(document));
		return true;
	} catch {
		return false;
	}
}
