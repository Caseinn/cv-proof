import type { CvConfig, CvData, CvFlowPage, CvFlowUnit } from '@/types/cv';
import { getFontScale, getPaperDimensions } from '@/lib/cv/design';
import { getSectionEntries, getSectionKind, getVisibleSections } from '@/lib/cv/sections';
import { isEntryBlank } from '@/lib/cv/format';

const HEADER_TO_SECTION_GAP_EM = 0.9;
const SECTION_GAP_EM = 0.8;
const ITEM_GAP_EM = 0.45;
const FIT_TOLERANCE_PX = 0.5;

/**
 * Builds the ordered flow units for the current document.
 *
 * @param data - Current resume content.
 * @param config - Current design and section configuration.
 * @returns Atomic blocks in document order.
 */
export function buildFlowUnits(data: CvData, config: CvConfig): CvFlowUnit[] {
	const units: CvFlowUnit[] = [{ key: 'header', kind: 'header', section: null, entryId: null, gapEm: 0 }];
	let hasPreviousSection = false;
	for (const section of getVisibleSections(config, data)) {
		const sectionGap = hasPreviousSection ? SECTION_GAP_EM : HEADER_TO_SECTION_GAP_EM;
		if (getSectionKind(config, section) === 'skills') {
			units.push({
				key: `section-${section}`,
				kind: 'section-start',
				section,
				entryId: null,
				gapEm: sectionGap,
			});
			hasPreviousSection = true;
			continue;
		}
		const entries = getSectionEntries(data, section).filter((entry) => !isEntryBlank(entry));
		entries.forEach((entry, index) => {
			if (index === 0) {
				units.push({
					key: `section-${section}`,
					kind: 'section-start',
					section,
					entryId: entry.id,
					gapEm: sectionGap,
				});
			} else {
				units.push({
					key: `entry-${section}-${index}-${entry.id}`,
					kind: 'entry',
					section,
					entryId: entry.id,
					gapEm: ITEM_GAP_EM,
				});
			}
		});
		hasPreviousSection = true;
	}
	return units;
}

/**
 * Returns the usable content height of one A4 page in CSS pixels.
 *
 * @param config - Current design configuration.
 * @returns Page height minus top and bottom margins.
 */
export function getPageContentHeightPx(config: CvConfig): number {
	const paper = getPaperDimensions();
	return (paper.heightMm * 96) / 25.4 - config.marginY * 96 * 2;
}

/**
 * Returns the base sheet font size in CSS pixels.
 *
 * @param config - Current design configuration.
 * @returns Font size in pixels at 96 dpi.
 */
export function getSheetFontSizePx(config: CvConfig): number {
	return (config.fontSize * getFontScale(config.fontKey) * 96) / 72;
}

/**
 * Packs flow units into pages without splitting a unit across pages.
 *
 * @param units - Ordered flow units.
 * @param heights - Measured pixel height of each unit key.
 * @param contentHeightPx - Usable height of one page.
 * @param fontSizePx - Base font size used to resolve em gaps.
 * @returns Pages with their assigned unit keys.
 */
export function paginateFlowUnits(
	units: readonly CvFlowUnit[],
	heights: Readonly<Record<string, number>>,
	contentHeightPx: number,
	fontSizePx: number,
): CvFlowPage[] {
	const pages: CvFlowPage[] = [];
	let current: CvFlowPage = { index: 0, unitKeys: [] };
	let usedHeight = 0;

	for (const unit of units) {
		const height = heights[unit.key] ?? 0;
		const gap = current.unitKeys.length === 0 ? 0 : unit.gapEm * fontSizePx;
		if (current.unitKeys.length > 0 && usedHeight + gap + height > contentHeightPx + FIT_TOLERANCE_PX) {
			pages.push(current);
			current = { index: pages.length, unitKeys: [unit.key] };
			usedHeight = height;
		} else {
			current.unitKeys.push(unit.key);
			usedHeight += gap + height;
		}
	}
	pages.push(current);
	return pages;
}
