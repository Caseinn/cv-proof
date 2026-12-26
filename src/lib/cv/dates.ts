import type { CvEntry, ParsedPeriod, StoredDateParts } from '@/types/cv';

/**
 * Month choices shown in the structured date picker.
 */
export const MONTH_OPTIONS: readonly { value: string; label: string }[] = [
	{ value: '01', label: 'Jan' },
	{ value: '02', label: 'Feb' },
	{ value: '03', label: 'Mar' },
	{ value: '04', label: 'Apr' },
	{ value: '05', label: 'May' },
	{ value: '06', label: 'Jun' },
	{ value: '07', label: 'Jul' },
	{ value: '08', label: 'Aug' },
	{ value: '09', label: 'Sep' },
	{ value: '10', label: 'Oct' },
	{ value: '11', label: 'Nov' },
	{ value: '12', label: 'Dec' },
];

const MONTH_BY_NAME: Record<string, string> = {
	jan: '01',
	january: '01',
	feb: '02',
	february: '02',
	mar: '03',
	march: '03',
	apr: '04',
	april: '04',
	may: '05',
	jun: '06',
	june: '06',
	jul: '07',
	july: '07',
	aug: '08',
	august: '08',
	sep: '09',
	sept: '09',
	september: '09',
	oct: '10',
	october: '10',
	nov: '11',
	november: '11',
	dec: '12',
	december: '12',
};

const PRESENT_WORDS = new Set(['present', 'current', 'now']);

function parseDateToken(part: string): { date?: string; present?: boolean } | null {
	const trimmed = part.trim();
	if (PRESENT_WORDS.has(trimmed.toLowerCase())) {
		return { present: true };
	}
	const match = /^([A-Za-z]+)\.?\s+(\d{4})$/.exec(trimmed);
	if (!match) {
		return null;
	}
	const month = MONTH_BY_NAME[match[1].toLowerCase()];
	if (!month) {
		return null;
	}
	return { date: `${match[2]}-${month}` };
}

/**
 * Checks whether a value is a valid stored date in `YYYY-MM` form.
 *
 * @param value - Candidate stored date.
 * @returns True when the value has a four-digit year and a valid month.
 */
export function isStoredDate(value: string): boolean {
	return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

/**
 * Splits a stored date into month and year control values.
 *
 * @param value - Stored date in `YYYY-MM` form.
 * @returns Month and year parts, or empty strings when invalid.
 */
export function splitStoredDate(value: string): StoredDateParts {
	if (!isStoredDate(value)) {
		return { month: '', year: '' };
	}
	const [year, month] = value.split('-');
	return { month, year };
}

/**
 * Combines month and year control values into a stored date.
 *
 * @param month - Two-digit month.
 * @param year - Four-digit year.
 * @returns Stored date in `YYYY-MM` form, or an empty string when incomplete.
 */
export function composeStoredDate(month: string, year: string): string {
	if (!/^(0[1-9]|1[0-2])$/.test(month) || !/^\d{4}$/.test(year)) {
		return '';
	}
	return `${year}-${month}`;
}

/**
 * Formats a stored date as an abbreviated month and year.
 *
 * @param value - Stored date in `YYYY-MM` form.
 * @returns Label such as "Aug 2026", or an empty string when invalid.
 */
export function formatStoredDate(value: string): string {
	const { month, year } = splitStoredDate(value);
	if (!month) {
		return '';
	}
	return `${MONTH_OPTIONS[Number(month) - 1].label} ${year}`;
}

/**
 * Formats structured date fields into the period text shown on the sheet.
 *
 * @param startDate - Stored start date, or empty.
 * @param endDate - Stored end date, or empty.
 * @param isPresent - Whether the range is ongoing.
 * @returns Formatted period with an en dash between dates.
 */
export function formatDateRange(startDate: string, endDate: string, isPresent: boolean): string {
	const start = formatStoredDate(startDate);
	const end = formatStoredDate(endDate);
	if (!start) {
		return end;
	}
	if (isPresent) {
		return `${start} – Present`;
	}
	if (end) {
		return `${start} – ${end}`;
	}
	return start;
}

/**
 * Checks whether an entry has usable structured dates.
 *
 * @param entry - Entry date fields.
 * @returns True when a valid date exists or the entry is marked present.
 */
export function hasStructuredDates(entry: Pick<CvEntry, 'startDate' | 'endDate' | 'isPresent'>): boolean {
	return isStoredDate(entry.startDate) || isStoredDate(entry.endDate) || entry.isPresent;
}

/**
 * Resolves the displayed period text for an entry.
 *
 * @param entry - Entry date fields and fallback period text.
 * @returns Structured range text when dates exist, otherwise the manual period.
 */
export function formatEntryPeriod(
	entry: Pick<CvEntry, 'startDate' | 'endDate' | 'isPresent' | 'period'>,
): string {
	if (hasStructuredDates(entry)) {
		return formatDateRange(entry.startDate, entry.endDate, entry.isPresent);
	}
	return entry.period.trim();
}

/**
 * Parses a legacy free-text period into structured date fields.
 *
 * @param value - Period text such as "Aug 2026 – Present" or "Mar 2026".
 * @returns Parsed fields, or null when the text needs the custom fallback.
 */
export function parsePeriodText(value: string): ParsedPeriod | null {
	const normalized = value.trim().replace(/\s+/g, ' ').replace(/[–—−]/g, '-');
	if (!normalized) {
		return null;
	}
	const parts = normalized.split(/\s*-\s*/);
	const first = parseDateToken(parts[0] ?? '');
	if (!first?.date) {
		return null;
	}
	if (parts.length === 1) {
		return { startDate: first.date, endDate: '', isPresent: false };
	}
	if (parts.length === 2) {
		const second = parseDateToken(parts[1] ?? '');
		if (second?.present) {
			return { startDate: first.date, endDate: '', isPresent: true };
		}
		if (second?.date) {
			return { startDate: first.date, endDate: second.date, isPresent: false };
		}
	}
	return null;
}
