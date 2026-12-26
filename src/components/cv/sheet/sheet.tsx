import {
	Fragment,
	useEffect,
	useRef,
	useState,
	type CSSProperties,
	type ReactElement,
	type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import type {
	CvConfig,
	CvData,
	CvEntry,
	CvFlowPage,
	CvFlowUnit,
	CvSectionId,
	CvSheetProps,
	SkillRow,
} from '@/types/cv';
import { buildPrintPageRule, getSheetStyleVariables } from '@/lib/cv/design';
import { buildFlowUnits, getPageContentHeightPx, getSheetFontSizePx, paginateFlowUnits } from '@/lib/cv/flow';
import { formatEntryPeriod } from '@/lib/cv/dates';
import {
	formatCertificationHeading,
	formatEntryHeading,
	getNonEmptyBullets,
	isEntryBlank,
	isSkillRowBlank,
} from '@/lib/cv/format';
import {
	formatEducationRole,
	getSectionEntries,
	getSectionKind,
	getSectionSkillRows,
	getSectionTitle,
	getVisibleSections,
} from '@/lib/cv/sections';
import { getContactLinks, isSafeImageSource, normalizeExternalUrl, parseInlineLinks } from '@/lib/cv/links';
import { cn } from '@/lib/utils';

interface SheetPaginationState {
	pages: CvFlowPage[] | null;
	needsMeasure: boolean;
	measureRef: RefObject<HTMLDivElement | null>;
}

const sheetBaseClass =
	'[font-family:var(--cv-font)] [font-size:var(--cv-size)] [font-weight:400] [line-height:var(--cv-line-height)] [font-variant-ligatures:none] [font-kerning:normal] [color:#000000] hyphens-auto [overflow-wrap:break-word] text-left [-webkit-font-smoothing:antialiased] [-moz-osx-font-smoothing:grayscale]';
const sheetShadowClass =
	'shadow-[0_0_0_1px_oklch(0.22_0.025_258_/_8%),0_2px_4px_oklch(0.22_0.025_258_/_6%),0_18px_40px_-12px_oklch(0.22_0.025_258_/_22%)]';
const publicShadowClass =
	'shadow-[0_0_0_1px_oklch(0.22_0.025_258_/_6%),0_14px_34px_-18px_oklch(0.22_0.025_258_/_25%)]';
const sheetPrintClass =
	'print:w-auto! print:min-h-0! print:m-0! print:p-0! print:shadow-none! print:[-webkit-print-color-adjust:exact] print:[print-color-adjust:exact]';
const pagePrintClass =
	'print:m-0! print:shadow-none! print:break-after-page last:print:break-after-auto print:[-webkit-print-color-adjust:exact] print:[print-color-adjust:exact]';
const linkClass = 'text-[color:var(--cv-link-color)] no-underline hover:underline print:no-underline!';
const entryHeadClass = 'grid grid-cols-[72fr_26fr] items-baseline gap-x-[2fr]';
const sectionTitleClass =
	'mt-0 mb-[0.5em] border-b-[0.5pt] border-solid border-black pt-0 pb-[0.06em] text-[1.2em] leading-[1.2] font-bold [text-transform:var(--cv-heading-transform)] print:break-after-avoid';

function InlineText({ text }: { text: string }): ReactElement {
	const segments = parseInlineLinks(text);
	return (
		<>
			{segments.map((segment, index) =>
				segment.href ? (
					<a
						key={`link-${index}`}
						href={segment.href}
						className={linkClass}
						target="_blank"
						rel="noopener noreferrer"
					>
						{segment.text}
					</a>
				) : (
					<Fragment key={`text-${index}`}>{segment.text}</Fragment>
				),
			)}
		</>
	);
}

function CvBullets({ bullets }: { bullets: string[] }): ReactElement | null {
	const visible = getNonEmptyBullets(bullets);
	if (visible.length === 0) {
		return null;
	}
	return (
		<ul className="mt-[0.3em] mb-0 list-none p-0">
			{visible.map((bullet, index) => (
				<li
					key={index}
					className="relative pl-[1.1em] [text-align:var(--cv-justify)] before:absolute before:top-0 before:left-[0.05em] before:content-['•'] [&+&]:mt-[0.3em]"
				>
					<InlineText text={bullet} />
				</li>
			))}
		</ul>
	);
}

function CvEntryView({ entry, section }: { entry: CvEntry; section: CvSectionId }): ReactElement {
	const roleLine = section === 'education' ? formatEducationRole(entry.role, entry.gpa) : entry.role.trim();
	return (
		<div className="break-inside-avoid [&+&]:mt-[0.45em]">
			<div className={entryHeadClass}>
				<span className="min-w-0 font-bold">
					<InlineText text={formatEntryHeading(entry.organization, entry.location)} />
				</span>
				<span className="text-right font-bold">
					<InlineText text={formatEntryPeriod(entry)} />
				</span>
			</div>
			{roleLine ? (
				<p className="m-0 italic">
					<InlineText text={roleLine} />
				</p>
			) : null}
			{entry.intro.trim() ? (
				<p className="mt-[0.35em] mb-0 [text-align:var(--cv-justify)]">
					<InlineText text={entry.intro} />
				</p>
			) : null}
			<CvBullets bullets={entry.bullets} />
		</div>
	);
}

function CvEntryList({
	entries,
	section,
}: {
	entries: CvEntry[];
	section: CvSectionId;
}): ReactElement | null {
	const visible = entries.filter((entry) => !isEntryBlank(entry));
	if (visible.length === 0) {
		return null;
	}
	return (
		<div>
			{visible.map((entry) => (
				<CvEntryView key={entry.id} entry={entry} section={section} />
			))}
		</div>
	);
}

function CvCertificationList({ entries }: { entries: CvEntry[] }): ReactElement | null {
	const visible = entries.filter((entry) => !isEntryBlank(entry));
	if (visible.length === 0) {
		return null;
	}
	return (
		<ul className="m-0 list-none p-0">
			{visible.map((entry) => {
				const line = formatCertificationHeading(entry.organization, entry.role);
				const href = normalizeExternalUrl(entry.url);
				return (
					<li className={cn(entryHeadClass, 'break-inside-avoid [&+&]:mt-[0.45em]')} key={entry.id}>
						<span className="min-w-0 font-bold">
							{line && href ? (
								<a href={href} className={linkClass} target="_blank" rel="noopener noreferrer">
									{line}
								</a>
							) : (
								<InlineText text={line} />
							)}
						</span>
						<span className="text-right">
							<InlineText text={formatEntryPeriod(entry)} />
						</span>
					</li>
				);
			})}
		</ul>
	);
}

function CvSkills({ rows }: { rows: SkillRow[] }): ReactElement | null {
	const visible = rows.filter((row) => !isSkillRowBlank(row));
	if (visible.length === 0) {
		return null;
	}
	return (
		<div className="grid grid-cols-[max-content_0.5em_minmax(0,1fr)] items-baseline gap-x-[0.3em] gap-y-[0.05em]">
			{visible.map((row) => (
				<Fragment key={row.id}>
					<span className="font-bold whitespace-nowrap">
						<InlineText text={row.label} />
					</span>
					<span className="text-center">:</span>
					<span className="min-w-0 [text-align:var(--cv-justify)]">
						<InlineText text={row.value} />
					</span>
				</Fragment>
			))}
		</div>
	);
}

function CvHeaderView({ data, config }: CvSheetProps): ReactElement {
	const name = data.header.name.trim() || 'Your Name';
	const contacts = getContactLinks(data.header);
	const photoSrc = isSafeImageSource(data.header.photo) ? data.header.photo.trim() : '';
	const summary = data.header.summary.trim();

	return (
		<header className="flex items-end gap-[calc(0.25cm+0.02in)]">
			{config.showPhoto && photoSrc ? (
				<div className="h-[1.05in] w-[0.7in] flex-none basis-[0.7in] overflow-hidden bg-[#e5e7eb]">
					<img
						className="block size-full object-cover [object-position:center_18%]"
						src={photoSrc}
						alt={`Portrait of ${name}`}
						decoding="async"
					/>
				</div>
			) : null}
			<div className="min-w-0 flex-1 basis-0">
				<h1 className="m-0 text-[2.6em] leading-[1.02] font-bold">{name}</h1>
				{contacts.length > 0 ? (
					<p className="mt-[0.15em] mb-0 text-[0.9em] leading-[1.2]">
						{contacts.map((contact, index) => (
							<Fragment key={contact.id}>
								{index > 0 ? (
									<span className="mx-[0.8em] text-black" aria-hidden="true">
										|
									</span>
								) : null}
								<a href={contact.href} className={linkClass} target="_blank" rel="noopener noreferrer">
									{contact.label}
								</a>
							</Fragment>
						))}
					</p>
				) : null}
				{summary ? (
					<p className="mt-[1.1em] mb-0 [text-align:var(--cv-justify)] text-[0.9em]">
						<InlineText text={summary} />
					</p>
				) : null}
			</div>
		</header>
	);
}

function CvSectionBody({
	section,
	data,
	config,
}: {
	section: CvSectionId;
	data: CvData;
	config: CvConfig;
}): ReactElement | null {
	if (getSectionKind(config, section) === 'skills') {
		return <CvSkills rows={getSectionSkillRows(data, config, section)} />;
	}
	const entries = getSectionEntries(data, section);
	if (section === 'certifications') {
		return <CvCertificationList entries={entries} />;
	}
	return <CvEntryList entries={entries} section={section} />;
}

function findEntry(data: CvData, section: CvSectionId, entryId: string | null): CvEntry | null {
	if (!entryId) {
		return null;
	}
	return getSectionEntries(data, section).find((entry) => entry.id === entryId) ?? null;
}

function FlowUnitContent({
	unit,
	data,
	config,
}: {
	unit: CvFlowUnit;
	data: CvData;
	config: CvConfig;
}): ReactElement | null {
	if (unit.kind === 'header') {
		return <CvHeaderView data={data} config={config} />;
	}
	const section = unit.section;
	if (!section) {
		return null;
	}
	if (unit.kind === 'section-start') {
		if (getSectionKind(config, section) === 'skills') {
			return (
				<section className="mt-0">
					<h2 className={sectionTitleClass}>{getSectionTitle(data, section)}</h2>
					<CvSkills rows={getSectionSkillRows(data, config, section)} />
				</section>
			);
		}
		const entry = findEntry(data, section, unit.entryId);
		return (
			<section className="mt-0">
				<h2 className={sectionTitleClass}>{getSectionTitle(data, section)}</h2>
				{entry ? (
					section === 'certifications' ? (
						<CvCertificationList entries={[entry]} />
					) : (
						<CvEntryList entries={[entry]} section={section} />
					)
				) : null}
			</section>
		);
	}
	const entry = findEntry(data, section, unit.entryId);
	if (!entry) {
		return null;
	}
	return section === 'certifications' ? (
		<CvCertificationList entries={[entry]} />
	) : (
		<CvEntryList entries={[entry]} section={section} />
	);
}

/**
 * Renders the resume as one continuous flow, used as the fallback before
 * pagination measurements are available.
 *
 * @param props - Resume content and design settings.
 * @returns Continuous article element with its print page rule.
 */
export function CvContinuousSheet({ data, config, surface = 'editor' }: CvSheetProps): ReactElement {
	const sections = getVisibleSections(config, data);
	const sheetStyle = getSheetStyleVariables(config) as CSSProperties;
	const pageRule = buildPrintPageRule(config);
	const name = data.header.name.trim() || 'Your Name';
	const isPublic = surface === 'public';

	return (
		<>
			<style>{pageRule}</style>
			<article
				className={cn(
					sheetBaseClass,
					'min-h-[var(--cv-paper-height)] w-[var(--cv-paper-width)] px-[var(--cv-margin-x)] py-[var(--cv-margin-y)]',
					'bg-white',
					isPublic ? publicShadowClass : sheetShadowClass,
					sheetPrintClass,
				)}
				style={sheetStyle}
				aria-label={`Resume of ${name}`}
			>
				<CvHeaderView data={data} config={config} />
				{sections.map((section, index) => (
					<section className={cn('mt-[0.8em]', index === 0 && 'mt-[0.9em]')} key={section}>
						<h2 className={sectionTitleClass}>{getSectionTitle(data, section)}</h2>
						<CvSectionBody section={section} data={data} config={config} />
					</section>
				))}
			</article>
		</>
	);
}

function useSheetPagination(units: CvFlowUnit[], data: CvData, config: CvConfig): SheetPaginationState {
	const [mounted, setMounted] = useState(false);
	const [fontReady, setFontReady] = useState(false);
	const [pages, setPages] = useState<CvFlowPage[] | null>(null);
	const measureRef = useRef<HTMLDivElement>(null);
	const measuredFor = useRef<{ data: CvData; config: CvConfig; fontReady: boolean } | null>(null);
	const needsMeasure =
		mounted &&
		(pages === null ||
			measuredFor.current?.data !== data ||
			measuredFor.current?.config !== config ||
			measuredFor.current?.fontReady !== fontReady);

	useEffect(() => {
		setMounted(true);
		let cancelled = false;
		Promise.allSettled([
			document.fonts.load('400 12pt "TeX Gyre Heros"'),
			document.fonts.load('700 12pt "TeX Gyre Heros"'),
			document.fonts.load('italic 400 12pt "TeX Gyre Heros"'),
		])
			.then(() => document.fonts.ready)
			.then(() => {
				if (!cancelled) {
					setFontReady(true);
				}
			});
		return () => {
			cancelled = true;
		};
	}, []);

	useEffect(() => {
		const node = measureRef.current;
		if (!mounted || !needsMeasure || !node) {
			return;
		}
		const heights: Record<string, number> = {};
		node.querySelectorAll<HTMLElement>('[data-flow-key]').forEach((element) => {
			const key = element.dataset.flowKey;
			if (key) {
				heights[key] = element.getBoundingClientRect().height;
			}
		});
		const nextPages = paginateFlowUnits(
			units,
			heights,
			getPageContentHeightPx(config),
			getSheetFontSizePx(config),
		);
		measuredFor.current = { data, config, fontReady };
		setPages(nextPages);
	}, [mounted, needsMeasure, units, data, config, fontReady]);

	return { pages, needsMeasure, measureRef };
}

/**
 * Renders the resume as fixed A4 pages, packing entries so no unit splits across
 * pages. Falls back to a continuous sheet until measurements are available.
 *
 * @param props - Resume content and design settings.
 * @returns A4 page elements or the continuous fallback.
 */
export function CvSheet({ data, config, surface = 'editor' }: CvSheetProps): ReactElement {
	const units = buildFlowUnits(data, config);
	const { pages, needsMeasure, measureRef } = useSheetPagination(units, data, config);
	const sheetStyle = getSheetStyleVariables(config) as CSSProperties;
	const pageRule = buildPrintPageRule(config, true);
	const unitByKey = new Map(units.map((unit) => [unit.key, unit]));
	const name = data.header.name.trim() || 'Your Name';
	const isPublic = surface === 'public';
	const measureClassName = cn(
		sheetBaseClass,
		'absolute top-0 left-[-10000px] h-0 w-[calc(var(--cv-paper-width)-var(--cv-margin-x)-var(--cv-margin-x))] overflow-hidden invisible pointer-events-none',
	);
	const pageClassName = cn(
		sheetBaseClass,
		'h-[var(--cv-paper-height)] w-[var(--cv-paper-width)] overflow-hidden bg-white px-[var(--cv-margin-x)] py-[var(--cv-margin-y)]',
		isPublic ? publicShadowClass : sheetShadowClass,
		pagePrintClass,
	);
	const measureLayer =
		needsMeasure && typeof document !== 'undefined'
			? createPortal(
					<div ref={measureRef} className={measureClassName} style={sheetStyle} aria-hidden="true">
						{units.map((unit) => (
							<div key={unit.key} className="flow-root" data-flow-key={unit.key}>
								<FlowUnitContent unit={unit} data={data} config={config} />
							</div>
						))}
					</div>,
					document.body,
				)
			: null;

	return (
		<>
			{pages ? (
				<>
					<style>{pageRule}</style>
					<div
						className={cn(
							'flex flex-col items-center',
							isPublic ? 'gap-6' : 'gap-5',
							'print:block! print:gap-0!',
						)}
					>
						{pages.map((page) => (
							<article
								className={pageClassName}
								key={page.index}
								style={sheetStyle}
								aria-label={`Resume of ${name}, page ${page.index + 1} of ${pages.length}`}
							>
								{page.unitKeys.map((unitKey, unitIndex) => {
									const unit = unitByKey.get(unitKey);
									if (!unit) {
										return null;
									}
									const gapStyle = unitIndex === 0 ? undefined : { marginTop: `${unit.gapEm}em` };
									return (
										<div className="flow-root" key={unitKey} style={gapStyle}>
											<FlowUnitContent unit={unit} data={data} config={config} />
										</div>
									);
								})}
							</article>
						))}
					</div>
				</>
			) : null}
			{measureLayer}
			{pages ? null : <CvContinuousSheet data={data} config={config} surface={surface} />}
		</>
	);
}
