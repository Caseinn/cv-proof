import type {
	BuiltInSectionId,
	CvConfig,
	CvData,
	CvEntry,
	CvHeader,
	CvSectionId,
	CvSectionKind,
	EntryFieldConfig,
	MoveDirection,
	SectionDefinition,
	SkillRow,
} from '@/types/cv';
import { isEntryBlank, isSkillRowBlank } from '@/lib/cv/format';

/**
 * Default display order of the built-in resume sections.
 */
export const DEFAULT_SECTION_ORDER: readonly BuiltInSectionId[] = [
	'education',
	'experience',
	'organizations',
	'certifications',
	'skills',
];

/**
 * Metadata for every built-in section.
 */
export const SECTION_DEFINITIONS: Record<BuiltInSectionId, SectionDefinition> = {
	education: {
		id: 'education',
		defaultTitle: 'Education',
		noun: 'education',
		hasEntries: true,
		bullets: true,
		kind: 'entries',
	},
	experience: {
		id: 'experience',
		defaultTitle: 'Work Experience',
		noun: 'experience',
		hasEntries: true,
		bullets: true,
		kind: 'entries',
	},
	organizations: {
		id: 'organizations',
		defaultTitle: 'Organizational and Event Experience',
		noun: 'organization',
		hasEntries: true,
		bullets: true,
		kind: 'entries',
	},
	certifications: {
		id: 'certifications',
		defaultTitle: 'Certifications and Training',
		noun: 'certification',
		hasEntries: true,
		bullets: false,
		kind: 'entries',
	},
	skills: {
		id: 'skills',
		defaultTitle: 'Skills',
		noun: 'skill row',
		hasEntries: false,
		bullets: false,
		kind: 'skills',
	},
};

/**
 * Fallback titles used when a built-in section title is empty or missing.
 */
export const DEFAULT_SECTION_TITLES: Record<BuiltInSectionId, string> = {
	education: SECTION_DEFINITIONS.education.defaultTitle,
	experience: SECTION_DEFINITIONS.experience.defaultTitle,
	organizations: SECTION_DEFINITIONS.organizations.defaultTitle,
	certifications: SECTION_DEFINITIONS.certifications.defaultTitle,
	skills: SECTION_DEFINITIONS.skills.defaultTitle,
};

/**
 * Editable fields rendered for each built-in entry section, in display order.
 */
export const SECTION_FIELD_CONFIG: Record<
	Exclude<BuiltInSectionId, 'skills'>,
	readonly EntryFieldConfig[]
> = {
	education: [
		{
			field: 'organization',
			label: 'Institution',
			placeholder: 'University or Institute',
			kind: 'input',
			wide: true,
		},
		{
			field: 'location',
			label: 'Location',
			placeholder: 'City, Country',
			kind: 'input',
			wide: true,
		},
		{
			field: 'period',
			label: 'Dates',
			placeholder: 'Aug 2022 – Jul 2026',
			kind: 'dates',
			wide: true,
		},
		{
			field: 'role',
			label: 'Degree',
			placeholder: 'Bachelor of Informatics Engineering',
			kind: 'input',
			wide: true,
		},
		{
			field: 'gpa',
			label: 'GPA',
			placeholder: '3.49/4.00',
			kind: 'input',
			wide: true,
		},
	],
	experience: [
		{
			field: 'organization',
			label: 'Company',
			placeholder: 'Company Name',
			kind: 'input',
			wide: true,
		},
		{
			field: 'location',
			label: 'Location',
			placeholder: 'City, Country',
			kind: 'input',
			wide: true,
		},
		{
			field: 'period',
			label: 'Dates',
			placeholder: 'Aug 2026 – Present',
			kind: 'dates',
			wide: true,
		},
		{
			field: 'role',
			label: 'Role',
			placeholder: 'Job Title',
			kind: 'input',
			wide: true,
		},
		{
			field: 'intro',
			label: 'Team or Context',
			placeholder: 'Team, department, or programme context (optional)',
			kind: 'textarea',
			wide: true,
		},
	],
	organizations: [
		{
			field: 'organization',
			label: 'Organization',
			placeholder: 'Organization Name',
			kind: 'input',
			wide: true,
		},
		{
			field: 'period',
			label: 'Dates',
			placeholder: 'May 2024 – Jun 2026',
			kind: 'dates',
			wide: true,
		},
		{
			field: 'role',
			label: 'Role',
			placeholder: 'Role or Position',
			kind: 'input',
			wide: true,
		},
		{
			field: 'intro',
			label: 'Context',
			placeholder: 'Team or event context (optional)',
			kind: 'textarea',
			wide: true,
		},
	],
	certifications: [
		{
			field: 'organization',
			label: 'Certification',
			placeholder: 'Certification Name',
			kind: 'input',
			wide: true,
		},
		{
			field: 'role',
			label: 'Issuer',
			placeholder: 'Issuing Organization',
			kind: 'input',
			wide: true,
		},
		{
			field: 'period',
			label: 'Certification Dates',
			placeholder: 'Dec 2026 – Dec 2029',
			kind: 'dates',
			wide: true,
		},
		{
			field: 'url',
			label: 'Verification URL',
			placeholder: 'https://www.credly.com/...',
			kind: 'input',
			wide: true,
		},
	],
};

/**
 * Editable fields rendered for custom entry-list sections.
 */
export const CUSTOM_ENTRY_FIELD_CONFIG: readonly EntryFieldConfig[] = [
	{
		field: 'organization',
		label: 'Title',
		placeholder: 'Project, award, or publication name',
		kind: 'input',
		wide: true,
	},
	{
		field: 'role',
		label: 'Subtitle',
		placeholder: 'Role, issuer, or short descriptor (optional)',
		kind: 'input',
		wide: true,
	},
	{
		field: 'location',
		label: 'Location',
		placeholder: 'City, Country (optional)',
		kind: 'input',
		wide: true,
	},
	{
		field: 'period',
		label: 'Dates',
		placeholder: 'Jan 2025 – Present',
		kind: 'dates',
		wide: true,
	},
	{
		field: 'intro',
		label: 'Context',
		placeholder: 'One line of context (optional)',
		kind: 'textarea',
		wide: true,
	},
];

/**
 * Checks whether an arbitrary value is one of the built-in section identifiers.
 *
 * @param value - Value to inspect.
 * @returns True when value is a built-in section identifier.
 */
export function isBuiltInSectionId(value: unknown): value is BuiltInSectionId {
	return typeof value === 'string' && Object.hasOwn(SECTION_DEFINITIONS, value);
}

function findCustomSection(config: CvConfig, section: CvSectionId) {
	return config.customSections.find((item) => item.id === section);
}

/**
 * Resolves the layout kind of a section.
 *
 * @param config - Document configuration.
 * @param section - Section identifier.
 * @returns Layout used to edit and render the section.
 */
export function getSectionKind(config: CvConfig, section: CvSectionId): CvSectionKind {
	if (section === 'skills') {
		return 'skills';
	}
	return findCustomSection(config, section)?.kind ?? 'entries';
}

/**
 * Resolves metadata for a built-in or custom section.
 *
 * @param config - Document configuration.
 * @param section - Section identifier.
 * @returns Section definition, falling back to a custom entry list.
 */
export function getSectionDefinition(config: CvConfig, section: CvSectionId): SectionDefinition {
	if (isBuiltInSectionId(section)) {
		return SECTION_DEFINITIONS[section];
	}
	const custom = findCustomSection(config, section);
	const kind = custom?.kind ?? 'entries';
	return {
		id: section,
		defaultTitle: 'Untitled Section',
		noun: kind === 'skills' ? 'skill row' : 'entry',
		hasEntries: kind === 'entries',
		bullets: kind === 'entries',
		kind,
	};
}

/**
 * Returns editable fields for a section.
 *
 * @param config - Document configuration.
 * @param section - Section identifier.
 * @returns Field definitions in display order.
 */
export function getSectionFieldConfig(config: CvConfig, section: CvSectionId): readonly EntryFieldConfig[] {
	if (getSectionKind(config, section) === 'skills') {
		return [];
	}
	if (isBuiltInSectionId(section) && section !== 'skills') {
		return SECTION_FIELD_CONFIG[section];
	}
	return CUSTOM_ENTRY_FIELD_CONFIG;
}

/**
 * Returns the stored entries for a section.
 *
 * @param data - Document content.
 * @param section - Section identifier.
 * @returns Entries belonging to the section, or an empty list.
 */
export function getSectionEntries(data: CvData, section: CvSectionId): CvEntry[] {
	return data.entries[section] ?? [];
}

/**
 * Returns the stored rows for a skill-row section.
 *
 * @param data - Document content.
 * @param config - Document configuration.
 * @param section - Section identifier.
 * @returns Rows belonging to the section, or an empty list.
 */
export function getSectionSkillRows(data: CvData, config: CvConfig, section: CvSectionId): SkillRow[] {
	if (getSectionKind(config, section) !== 'skills') {
		return [];
	}
	if (section === 'skills') {
		return data.skills;
	}
	return data.customSkills[section] ?? [];
}

/**
 * Returns the section order with every valid section present once.
 *
 * @param config - Document configuration.
 * @returns Sanitized section identifiers in display order.
 */
export function getOrderedSections(config: CvConfig): CvSectionId[] {
	const known = new Set<string>([...DEFAULT_SECTION_ORDER, ...config.customSections.map((item) => item.id)]);
	const ordered = Array.from(new Set(config.sectionOrder.filter((section) => known.has(section))));
	const missingCustom = config.customSections.map((item) => item.id).filter((id) => !ordered.includes(id));
	return [...ordered, ...missingCustom];
}

/**
 * Checks whether a section is hidden by the configuration.
 *
 * @param config - Document configuration.
 * @param section - Section identifier.
 * @returns True when the section is hidden.
 */
export function isSectionHidden(config: CvConfig, section: CvSectionId): boolean {
	return config.hiddenSections.includes(section);
}

/**
 * Checks whether a section has at least one non-empty item.
 *
 * @param data - Document content.
 * @param config - Document configuration.
 * @param section - Section identifier.
 * @returns True when the section has visible content.
 */
export function sectionHasContent(data: CvData, config: CvConfig, section: CvSectionId): boolean {
	if (getSectionKind(config, section) === 'skills') {
		return getSectionSkillRows(data, config, section).some((row) => !isSkillRowBlank(row));
	}
	return getSectionEntries(data, section).some((entry) => !isEntryBlank(entry));
}

/**
 * Returns sections in render order, skipping hidden and empty sections.
 *
 * @param config - Document configuration.
 * @param data - Document content.
 * @returns Section identifiers to render on the sheet.
 */
export function getVisibleSections(config: CvConfig, data: CvData): CvSectionId[] {
	return getOrderedSections(config).filter(
		(section) => !isSectionHidden(config, section) && sectionHasContent(data, config, section),
	);
}

/**
 * Checks whether every header field is blank.
 *
 * @param header - Resume header to inspect.
 * @returns True when no header text or photo is present.
 */
export function isCvHeaderEmpty(header: CvHeader): boolean {
	return [header.name, header.email, header.linkedin, header.website, header.summary, header.photo].every(
		(value) => value.trim().length === 0,
	);
}

/**
 * Checks whether a CV has no visible content.
 *
 * @param data - Document content.
 * @param config - Document configuration.
 * @returns True when the header is blank and no section has visible content.
 */
export function isCvDocumentEmpty(data: CvData, config: CvConfig): boolean {
	return isCvHeaderEmpty(data.header) && getVisibleSections(config, data).length === 0;
}

/**
 * Resolves the heading for a section, falling back to the template title.
 *
 * @param data - Document content.
 * @param section - Section identifier.
 * @returns Trimmed title or its default.
 */
export function getSectionTitle(data: CvData, section: CvSectionId): string {
	const title = data.sectionTitles[section]?.trim();
	if (title) {
		return title;
	}
	if (isBuiltInSectionId(section)) {
		return DEFAULT_SECTION_TITLES[section];
	}
	return 'Untitled Section';
}

/**
 * Counts visible items in a section.
 *
 * @param data - Document content.
 * @param config - Document configuration.
 * @param section - Section identifier.
 * @returns Number of non-empty entries or skill rows.
 */
export function countSectionItems(data: CvData, config: CvConfig, section: CvSectionId): number {
	if (getSectionKind(config, section) === 'skills') {
		return getSectionSkillRows(data, config, section).filter((row) => !isSkillRowBlank(row)).length;
	}
	return getSectionEntries(data, section).filter((entry) => !isEntryBlank(entry)).length;
}

/**
 * Returns the singular or plural noun for items in a section.
 *
 * @param config - Document configuration.
 * @param section - Section identifier.
 * @param count - Number of visible items.
 * @returns Lowercase item noun, such as "entry" or "rows".
 */
export function getSectionItemNoun(config: CvConfig, section: CvSectionId, count = 1): string {
	if (getSectionKind(config, section) === 'skills') {
		return count === 1 ? 'row' : 'rows';
	}
	return count === 1 ? 'entry' : 'entries';
}

/**
 * Formats a visible item count for a section label.
 *
 * @param data - Document content.
 * @param config - Document configuration.
 * @param section - Section identifier.
 * @returns Title-cased count label such as "2 Entries" or "1 Row".
 */
export function getSectionItemCountLabel(data: CvData, config: CvConfig, section: CvSectionId): string {
	const count = countSectionItems(data, config, section);
	return `${count} ${toTitleCase(getSectionItemNoun(config, section, count))}`;
}

/**
 * Moves a section one position in a section order list.
 *
 * @param order - Current section order.
 * @param section - Section to move.
 * @param direction - Direction to move.
 * @returns New order array.
 */
export function moveSectionInOrder(
	order: readonly CvSectionId[],
	section: CvSectionId,
	direction: MoveDirection,
): CvSectionId[] {
	const next = [...order];
	const index = next.indexOf(section);
	const target = direction === 'up' ? index - 1 : index + 1;
	if (index < 0 || target < 0 || target >= next.length) {
		return next;
	}
	const [moved] = next.splice(index, 1);
	next.splice(target, 0, moved);
	return next;
}

/**
 * Formats the display line for an education entry from its degree and GPA.
 *
 * @param role - Degree or study programme.
 * @param gpa - Grade point average.
 * @returns Combined italic line shown on the resume.
 */
export function formatEducationRole(role: string, gpa: string): string {
	const degree = role.trim();
	const grade = gpa.trim();
	if (!grade) {
		return degree;
	}
	if (!degree) {
		return grade;
	}
	const gradeLabel = /^gpa\b/i.test(grade) ? grade : `GPA: ${grade}`;
	return `${degree}, ${gradeLabel}`;
}

/**
 * Splits a legacy combined education line into degree and GPA fields.
 *
 * @param value - Stored degree line, optionally ending with a GPA suffix.
 * @returns Separated degree and GPA values.
 */
export function splitEducationRole(value: string): { role: string; gpa: string } {
	const match = /^(.*?),\s*GPA:\s*(.+)$/i.exec(value.trim());
	if (!match) {
		return { role: value, gpa: '' };
	}
	return { role: match[1].trim(), gpa: match[2].trim() };
}

/**
 * Converts a short lowercase label or noun into Title Case.
 *
 * @param value - Phrase to convert.
 * @returns Phrase with each word capitalized.
 */
export function toTitleCase(value: string): string {
	return value
		.trim()
		.split(/\s+/)
		.map((word) => (word ? `${word.charAt(0).toUpperCase()}${word.slice(1)}` : word))
		.join(' ');
}
