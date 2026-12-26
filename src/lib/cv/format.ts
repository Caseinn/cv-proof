import type { CvEntry, CvEntrySectionId, SkillRow } from '@/types/cv';

function joinHeadingParts(left: string, right: string): string {
	const first = left.trim();
	const second = right.trim();
	if (first && second) {
		return `${first} — ${second}`;
	}
	return first || second;
}

/**
 * Joins an organization and its location into the resume heading line.
 *
 * @param organization - School, company, or organization name.
 * @param location - City or country.
 * @returns Heading text with an em dash separator when both values exist.
 */
export function formatEntryHeading(organization: string, location: string): string {
	return joinHeadingParts(organization, location);
}

/**
 * Joins a certification title and its issuer into one line.
 *
 * @param title - Certification title.
 * @param issuer - Awarding organization.
 * @returns Certification line with an em dash separator when both values exist.
 */
export function formatCertificationHeading(title: string, issuer: string): string {
	return joinHeadingParts(title, issuer);
}

/**
 * Formats the identifying heading for an entry in a given section.
 *
 * @param section - Section that owns the entry.
 * @param entry - Entry to label.
 * @returns Heading text, or an empty string when the entry has no identifying text.
 */
export function getEntryHeadingText(section: CvEntrySectionId, entry: CvEntry): string {
	if (section === 'certifications') {
		return formatCertificationHeading(entry.organization, entry.role);
	}
	return formatEntryHeading(entry.organization, entry.location) || entry.role.trim();
}

/**
 * Removes empty bullet lines before rendering.
 *
 * @param bullets - Bullet strings from an entry.
 * @returns Bullets that contain visible text.
 */
export function getNonEmptyBullets(bullets: string[]): string[] {
	return bullets.filter((bullet) => bullet.trim().length > 0);
}

/**
 * Checks whether an entry has no visible content.
 *
 * @param entry - Entry to inspect.
 * @returns True when every field is empty.
 */
export function isEntryBlank(entry: CvEntry): boolean {
	const textFields = [
		entry.organization,
		entry.location,
		entry.period,
		entry.startDate,
		entry.endDate,
		entry.role,
		entry.gpa,
		entry.intro,
		entry.url,
	];
	return (
		textFields.every((field) => field.trim().length === 0) && getNonEmptyBullets(entry.bullets).length === 0
	);
}

/**
 * Checks whether a skill row has no visible content.
 *
 * @param row - Skill row to inspect.
 * @returns True when label and value are both empty.
 */
export function isSkillRowBlank(row: SkillRow): boolean {
	return row.label.trim().length === 0 && row.value.trim().length === 0;
}

/**
 * Builds a download filename from the candidate name.
 *
 * @param name - Full name shown in the header.
 * @returns Kebab-case JSON filename.
 */
export function buildBackupFileName(name: string): string {
	const slug = name
		.trim()
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
	return `${slug || 'resume'}-cv.json`;
}
