import type { ReactElement } from 'react';
import { ArrowsOutIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon } from '@phosphor-icons/react';
import type { CvSheetProps } from '@/types/cv';
import { Button } from '@/components/ui/button';
import { CvSheet } from '@/components/cv/sheet/sheet';
import { CvStateCard } from '@/components/cv/state-card';
import { usePreviewZoom } from '@/hooks/cv/use-preview-zoom';
import { getPaperDimensions, getPreviewNaturalWidthPx } from '@/lib/cv/design';
import { getVisibleSections, isCvDocumentEmpty } from '@/lib/cv/sections';
import { cn } from '@/lib/utils';

/**
 * Preview pane with zoom controls, proof marks, and the resume sheet.
 *
 * @param props - Resume content and design settings.
 * @returns Preview pane element.
 */
export function CvPreview({ data, config }: CvSheetProps): ReactElement {
	const naturalWidth = getPreviewNaturalWidthPx();
	const zoom = usePreviewZoom(naturalWidth);
	const paper = getPaperDimensions();
	const sectionCount = getVisibleSections(config, data).length;
	const sectionLabel = `${sectionCount} ${sectionCount === 1 ? 'Section' : 'Sections'}`;
	const isEmpty = isCvDocumentEmpty(data, config);
	const proofMarkClass =
		'pointer-events-none absolute size-3.5 [border-color:oklch(0.22_0.025_258_/_32%)] print:hidden';

	return (
		<section
			className="flex min-h-0 min-w-0 flex-1 flex-col border-b border-border bg-[var(--desk)] [background-image:radial-gradient(circle_at_1px_1px,oklch(0.3_0.02_255_/_12%)_1px,transparent_0)] [background-size:18px_18px] group-data-[resizing=true]:pointer-events-none lg:border-r-0 lg:border-b-0 print:block! print:border-0! print:bg-white! print:[background-image:none]!"
			data-tour="preview"
			aria-label="Resume Preview"
		>
			<div className="flex min-h-11 items-center justify-between gap-3 border-b border-border [border-bottom-color:color-mix(in_oklch,var(--border)_78%,transparent)] [background-color:color-mix(in_oklch,var(--card)_90%,transparent)] px-4 py-2 backdrop-blur-[6px] sm:px-6 print:hidden">
				<p className="m-0 flex min-w-0 items-center gap-2 overflow-hidden font-mono text-[10px] tracking-[0.04em] text-ellipsis whitespace-nowrap text-muted-foreground">
					<span className="size-1.5 flex-none rounded-full bg-[var(--brand)]" aria-hidden="true" />
					<span>Proof · {paper.name}</span>
					<span className="hidden sm:inline">
						· {paper.widthMm} × {paper.heightMm} mm
					</span>
				</p>
				<div className="flex items-center gap-1" role="group" aria-label="Preview Zoom">
					<Button
						variant="outline"
						size="icon-sm"
						onClick={zoom.zoomOut}
						disabled={zoom.scale <= 0.2}
						aria-label="Zoom Out"
						title="Zoom Out"
					>
						<MagnifyingGlassMinusIcon size={14} />
					</Button>
					<span
						className="w-11 text-center font-mono text-[11px] text-muted-foreground tabular-nums"
						aria-live="polite"
					>
						{zoom.percentage}%
					</span>
					<Button
						variant="outline"
						size="icon-sm"
						onClick={zoom.zoomIn}
						disabled={zoom.scale >= 1.6}
						aria-label="Zoom In"
						title="Zoom In"
					>
						<MagnifyingGlassPlusIcon size={14} />
					</Button>
					<Button
						variant={zoom.isFit ? 'secondary' : 'ghost'}
						size="sm"
						className="ml-1 h-7 px-2 text-[11px]"
						onClick={zoom.fit}
						aria-pressed={zoom.isFit}
					>
						<ArrowsOutIcon size={13} />
						Fit
					</Button>
				</div>
			</div>
			<div className="min-h-0 flex-1 [scrollbar-width:thin] [scrollbar-color:var(--scrollbar-thumb)_var(--scrollbar-track)] overflow-auto print:overflow-visible!">
				<div
					className={cn(
						'flex justify-center p-[clamp(20px,4vw,48px)_clamp(16px,4vw,32px)_clamp(48px,6vw,68px)] lg:p-[48px_32px_68px] print:block! print:p-0!',
						isEmpty && 'min-h-full items-center',
					)}
					ref={zoom.containerRef}
				>
					{isEmpty ? (
						<CvStateCard
							kind="empty"
							title="Your CV Is Empty"
							description="Start with your name in Content, or load a sample from Data to see the A4 layout."
							className="print:hidden"
						/>
					) : (
						<div className="flex w-fit flex-col items-center print:block! print:w-auto!">
							<div className="relative inline-block w-fit print:block! print:w-auto!">
								<span className={`${proofMarkClass} -top-4 -left-4 border-t border-l`} aria-hidden="true" />
								<span className={`${proofMarkClass} -top-4 -right-4 border-t border-r`} aria-hidden="true" />
								<span
									className={`${proofMarkClass} -bottom-4 -left-4 border-b border-l`}
									aria-hidden="true"
								/>
								<span
									className={`${proofMarkClass} -right-4 -bottom-4 border-r border-b`}
									aria-hidden="true"
								/>
								<div className="w-fit print:[zoom:1]!" style={{ zoom: zoom.scale }}>
									<CvSheet data={data} config={config} />
								</div>
							</div>
							<p
								className="mt-[30px] mb-0 font-mono text-[10px] tracking-[0.04em] [color:oklch(0.22_0.025_258_/_55%)] print:hidden"
								aria-hidden="true"
							>
								{sectionLabel} · {paper.name}
							</p>
						</div>
					)}
				</div>
			</div>
		</section>
	);
}
