import type { CvConfig, FontKey, FontOption } from '@/types/cv';

/**
 * Font options offered in the design panel.
 */
export const FONT_OPTIONS: readonly FontOption[] = [
	{
		key: 'heros',
		label: 'Heros (Helvetica-like)',
		stack: "'TeX Gyre Heros', 'Helvetica Neue', Arial, Helvetica, sans-serif",
	},
	{
		key: 'arial',
		label: 'Arial',
		stack: "Arial, 'Helvetica Neue', Helvetica, sans-serif",
	},
	{
		key: 'calibri',
		label: 'Calibri',
		stack: "Calibri, Candara, 'Segoe UI', Arial, sans-serif",
	},
	{
		key: 'georgia',
		label: 'Georgia',
		stack: "Georgia, 'Times New Roman', serif",
	},
	{
		key: 'cambria',
		label: 'Cambria',
		stack: "Cambria, Georgia, 'Times New Roman', serif",
	},
	{
		key: 'times',
		label: 'Times New Roman',
		stack: "'Times New Roman', Times, serif",
	},
];

/**
 * Preset link colors available in the design panel.
 */
export const LINK_COLOR_PRESETS: readonly string[] = [
	'#0055A0',
	'#111827',
	'#0F766E',
	'#166534',
	'#9F1239',
	'#6B21A8',
];

const FALLBACK_LINK_COLOR = '#0055A0';

/**
 * Normalizes a three- or six-digit hex color.
 *
 * @param value - Raw color input.
 * @param fallback - Color returned when the input is not a valid hex value.
 * @returns Lowercase six-digit hex color.
 */
export function normalizeHexColor(value: string, fallback = FALLBACK_LINK_COLOR): string {
	const trimmed = value.trim().replace(/^#/, '');
	const shortMatch = /^([0-9a-f]{3})$/i.exec(trimmed);
	if (shortMatch) {
		const expanded = shortMatch[1]
			.split('')
			.map((character) => character + character)
			.join('');
		return `#${expanded.toLowerCase()}`;
	}
	const fullMatch = /^([0-9a-f]{6})$/i.exec(trimmed);
	return fullMatch ? `#${fullMatch[1].toLowerCase()}` : fallback;
}

/**
 * Resolves the CSS font stack for a font key.
 *
 * @param key - Font key from the configuration.
 * @returns CSS font-family stack.
 */
export function getFontStack(key: FontKey): string {
	const option = FONT_OPTIONS.find((item) => item.key === key);
	return option ? option.stack : FONT_OPTIONS[0].stack;
}

/**
 * Returns the glyph scale applied to a font key. The template uses
 * TeX Gyre Heros at 0.94 scale; other families render at full size.
 *
 * @param key - Font key from the configuration.
 * @returns Multiplier applied to the configured point size.
 */
export function getFontScale(key: FontKey): number {
	return key === 'heros' ? 0.94 : 1;
}

/**
 * Returns the fixed A4 paper dimensions and display name.
 *
 * @returns Width and height in millimeters plus the paper name.
 */
export function getPaperDimensions(): {
	widthMm: number;
	heightMm: number;
	name: 'A4';
} {
	return { widthMm: 210, heightMm: 297, name: 'A4' };
}

/**
 * Builds CSS custom properties that style the resume sheet.
 *
 * @param config - Current design configuration.
 * @returns Map of CSS variable names to values.
 */
export function getSheetStyleVariables(config: CvConfig): Record<string, string> {
	const paper = getPaperDimensions();
	return {
		'--cv-font': getFontStack(config.fontKey),
		'--cv-size': `${config.fontSize * getFontScale(config.fontKey)}pt`,
		'--cv-line-height': String(config.lineHeight),
		'--cv-link-color': normalizeHexColor(config.linkColor),
		'--cv-margin-x': `${config.marginX}in`,
		'--cv-margin-y': `${config.marginY}in`,
		'--cv-paper-width': `${paper.widthMm}mm`,
		'--cv-paper-height': `${paper.heightMm}mm`,
		'--cv-justify': config.justifyText ? 'justify' : 'left',
		'--cv-heading-transform': config.uppercaseHeadings ? 'uppercase' : 'none',
	};
}

/**
 * Builds the dynamic A4 page rule used while printing.
 *
 * @param config - Current design configuration.
 * @param hasPagePadding - Whether sheets already carry margins through their padding.
 * @returns CSS text containing the A4 size and page margin.
 */
export function buildPrintPageRule(config: CvConfig, hasPagePadding = false): string {
	const paper = getPaperDimensions();
	const margin = hasPagePadding ? '0' : `${config.marginY}in ${config.marginX}in`;
	return `@page { size: ${paper.widthMm}mm ${paper.heightMm}mm; margin: ${margin}; }`;
}

/**
 * Computes the unscaled CSS width of the A4 sheet in pixels for zoom fitting.
 *
 * @returns Width in CSS pixels at 100% zoom.
 */
export function getPreviewNaturalWidthPx(): number {
	const paper = getPaperDimensions();
	return (paper.widthMm * 96) / 25.4;
}
