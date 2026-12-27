/**
 * Identifier for built-in CV sections.
 */
export type BuiltInSectionId = 'education' | 'experience' | 'organizations' | 'certifications' | 'skills';

/**
 * Layout used by a CV section.
 */
export type CvSectionKind = 'entries' | 'skills';

/**
 * Kind of font key stored in the CV configuration.
 */
export type FontKey = 'heros' | 'arial' | 'calibri' | 'georgia' | 'times' | 'cambria';

/**
 * A user-created section definition.
 */
export interface CvCustomSection {
	id: string;
	kind: CvSectionKind;
}

/**
 * Personal details and summary at the top of the resume.
 */
export interface CvHeader {
	name: string;
	email: string;
	linkedin: string;
	website: string;
	summary: string;
	photo: string;
}

/**
 * One dated item inside an entry section.
 */
export interface CvEntry {
	id: string;
	organization: string;
	location: string;
	period: string;
	startDate: string;
	endDate: string;
	isPresent: boolean;
	role: string;
	gpa: string;
	intro: string;
	bullets: string[];
	url: string;
}

/**
 * One row in a skills section.
 */
export interface SkillRow {
	id: string;
	label: string;
	value: string;
}

/**
 * Editable resume content.
 */
export interface CvData {
	header: CvHeader;
	entries: Record<string, CvEntry[]>;
	skills: SkillRow[];
	customSkills: Record<string, SkillRow[]>;
	sectionTitles: Record<string, string>;
}

/**
 * Visual and structural CV settings.
 */
export interface CvConfig {
	fontKey: FontKey;
	fontSize: number;
	lineHeight: number;
	linkColor: string;
	marginX: number;
	marginY: number;
	showPhoto: boolean;
	uppercaseHeadings: boolean;
	justifyText: boolean;
	customSections: CvCustomSection[];
	sectionOrder: string[];
	hiddenSections: string[];
}

/**
 * Complete persisted CV document used by the CV Proof editor.
 */
export interface CvDocument {
	version: 1;
	data: CvData;
	config: CvConfig;
}

/**
 * Default built-in section order matching the editor.
 */
export const DEFAULT_SECTION_ORDER: readonly BuiltInSectionId[] = [
	'education',
	'experience',
	'organizations',
	'certifications',
	'skills',
];

/**
 * Default built-in section titles matching the editor.
 */
export const DEFAULT_SECTION_TITLES: Record<BuiltInSectionId, string> = {
	education: 'Education',
	experience: 'Work Experience',
	organizations: 'Organizational and Event Experience',
	certifications: 'Certifications and Training',
	skills: 'Skills',
};

const FONT_KEYS: readonly FontKey[] = ['heros', 'arial', 'calibri', 'georgia', 'times', 'cambria'];
const BUILT_IN_SECTIONS = new Set<string>(DEFAULT_SECTION_ORDER);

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

function readStoredDate(value: unknown): string {
	if (typeof value !== 'string') {
		return '';
	}
	const trimmed = value.trim();
	return /^\d{4}-(0[1-9]|1[0-2])$/.test(trimmed) ? trimmed : '';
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
	section: string,
	supportsBullets: boolean,
	used: Set<string>,
): CvEntry {
	return {
		id: claimId(raw.id, section, used),
		organization: readString(raw.organization, ''),
		location: readString(raw.location, ''),
		period: readString(raw.period, ''),
		startDate: readStoredDate(raw.startDate),
		endDate: readStoredDate(raw.endDate),
		isPresent: section === 'certifications' ? false : readBoolean(raw.isPresent, false),
		role: readString(raw.role, ''),
		gpa: readString(raw.gpa, ''),
		intro: readString(raw.intro, ''),
		bullets: supportsBullets ? readBullets(raw.bullets) : [],
		url: readString(raw.url, ''),
	};
}

function normalizeEntries(raw: unknown, section: string, supportsBullets: boolean): CvEntry[] {
	if (!Array.isArray(raw)) {
		return [];
	}
	const used = new Set<string>();
	return raw
		.filter((item): item is Record<string, unknown> => isRecord(item))
		.map((item) => normalizeEntry(item, section, supportsBullets, used));
}

function normalizeSkills(raw: unknown): SkillRow[] {
	if (!Array.isArray(raw)) {
		return [];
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
	const record = isRecord(raw) ? raw : {};
	return {
		name: readString(record.name, ''),
		email: readString(record.email, ''),
		linkedin: readString(record.linkedin, ''),
		website: readString(record.website, ''),
		summary: readString(record.summary, ''),
		photo: readString(record.photo, ''),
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
		if (!id || BUILT_IN_SECTIONS.has(id) || used.has(id)) {
			continue;
		}
		used.add(id);
		sections.push({ id, kind: item.kind === 'skills' ? 'skills' : 'entries' });
	}
	return sections;
}

function normalizeConfig(raw: unknown): CvConfig {
	const record = isRecord(raw) ? raw : {};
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
		: [];
	const fontKey =
		typeof record.fontKey === 'string' && FONT_KEYS.includes(record.fontKey as FontKey)
			? (record.fontKey as FontKey)
			: 'heros';
	const linkColor = typeof record.linkColor === 'string' ? record.linkColor : '#0055A0';
	return {
		fontKey,
		fontSize: readNumber(record.fontSize, 10, 8, 16),
		lineHeight: readNumber(record.lineHeight, 1.2, 1, 1.8),
		linkColor: /^#[0-9a-f]{6}$/i.test(linkColor) ? linkColor.toLowerCase() : '#0055a0',
		marginX: readNumber(record.marginX, 0.75, 0.25, 1.5),
		marginY: readNumber(record.marginY, 0.7, 0.25, 1.5),
		showPhoto: readBoolean(record.showPhoto, false),
		uppercaseHeadings: readBoolean(record.uppercaseHeadings, true),
		justifyText: readBoolean(record.justifyText, true),
		customSections,
		sectionOrder,
		hiddenSections: Array.from(new Set(rawHidden)),
	};
}

/**
 * Creates a fresh blank CV document matching the editor starter.
 *
 * @returns Empty document with default section titles and design config.
 */
export function createBlankDocument(): CvDocument {
	return {
		version: 1,
		data: {
			header: {
				name: '',
				email: '',
				linkedin: '',
				website: '',
				summary: '',
				photo: '',
			},
			entries: {
				education: [],
				experience: [],
				organizations: [],
				certifications: [],
			},
			skills: [],
			customSkills: {},
			sectionTitles: { ...DEFAULT_SECTION_TITLES },
		},
		config: {
			fontKey: 'heros',
			fontSize: 10,
			lineHeight: 1.2,
			linkColor: '#0055A0',
			marginX: 0.75,
			marginY: 0.7,
			showPhoto: false,
			uppercaseHeadings: true,
			justifyText: true,
			customSections: [],
			sectionOrder: [...DEFAULT_SECTION_ORDER],
			hiddenSections: [],
		},
	};
}

/**
 * Validates and normalizes a CV document received from an MCP tool call.
 *
 * @param input - Raw document value.
 * @returns Normalized document, or null when required data/config objects are missing.
 */
export function parseCvDocument(input: unknown): CvDocument | null {
	const raw = typeof input === 'string' ? safeJsonParse(input) : input;
	if (!isRecord(raw) || !isRecord(raw.data) || !isRecord(raw.config)) {
		return null;
	}
	const data = raw.data;
	const config = normalizeConfig(raw.config);
	const entriesSource = isRecord(data.entries) ? data.entries : {};
	const customSkillsSource = isRecord(data.customSkills) ? data.customSkills : {};
	const entries: Record<string, CvEntry[]> = {
		education: normalizeEntries(entriesSource.education, 'education', true),
		experience: normalizeEntries(entriesSource.experience, 'experience', true),
		organizations: normalizeEntries(entriesSource.organizations, 'organizations', true),
		certifications: normalizeEntries(entriesSource.certifications, 'certifications', false),
	};
	const customSkills: Record<string, SkillRow[]> = {};
	for (const custom of config.customSections) {
		if (custom.kind === 'entries') {
			entries[custom.id] = normalizeEntries(entriesSource[custom.id], custom.id, true);
		} else {
			customSkills[custom.id] = normalizeSkills(customSkillsSource[custom.id]);
		}
	}
	const rawTitles = isRecord(data.sectionTitles) ? data.sectionTitles : {};
	const sectionTitles: Record<string, string> = {};
	for (const [key, value] of Object.entries(rawTitles)) {
		if (typeof value === 'string') {
			sectionTitles[key] = value;
		}
	}
	for (const section of DEFAULT_SECTION_ORDER) {
		if (!(section in sectionTitles)) {
			sectionTitles[section] = DEFAULT_SECTION_TITLES[section];
		}
	}
	for (const custom of config.customSections) {
		if (!(custom.id in sectionTitles)) {
			sectionTitles[custom.id] = 'Untitled Section';
		}
	}
	return {
		version: 1,
		data: {
			header: normalizeHeader(data.header),
			entries,
			skills: normalizeSkills(data.skills),
			customSkills,
			sectionTitles,
		},
		config,
	};
}

function safeJsonParse(value: string): unknown {
	try {
		return JSON.parse(value.replace(/^\uFEFF/, ''));
	} catch {
		return null;
	}
}
