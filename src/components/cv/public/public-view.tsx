import { useEffect, type ReactElement } from 'react';
import { ArrowClockwiseIcon, PencilSimpleLineIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { CvSheet } from '@/components/cv/sheet/sheet';
import { CvStateCard } from '@/components/cv/state-card';
import { useMediaQuery } from '@/hooks/use-media-query';
import { usePublishedDocument } from '@/hooks/cv/use-published-document';
import { useSheetFit } from '@/hooks/cv/use-sheet-fit';
import { getPreviewNaturalWidthPx } from '@/lib/cv/design';
import { PUBLISHED_CV_LOAD_ERROR } from '@/lib/cv/published';
import { isCvDocumentEmpty } from '@/lib/cv/sections';

/**
 * Pure public CV view that renders the published snapshot at the root route.
 *
 * @returns Clean resume page without editor chrome.
 */
export function CvPublicView(): ReactElement {
	const { document: cvDocument, status, error, retry } = usePublishedDocument();
	const { data, config } = cvDocument;
	const isWide = useMediaQuery('(min-width: 900px)');
	const fit = useSheetFit(getPreviewNaturalWidthPx());
	const isEmpty = status === 'ready' && isCvDocumentEmpty(data, config);
	const name = data.header.name.trim() || 'Resume';
	const heading = `${name} — Resume`;
	const title = status === 'loading' ? 'Loading CV — Resume' : isEmpty ? 'No Published CV — Resume' : heading;
	const resumeView = isWide ? (
		<CvSheet data={data} config={config} surface="public" />
	) : (
		<div className="flex justify-center print:block! print:[zoom:1]!" style={{ zoom: fit.scale }}>
			<CvSheet data={data} config={config} surface="public" />
		</div>
	);

	useEffect(() => {
		document.title = title;
	}, [title]);

	return (
		<main className="flex min-h-dvh items-start justify-center bg-[var(--desk)] p-4 min-[900px]:px-8 min-[900px]:pt-11 min-[900px]:pb-16 print:block! print:min-h-0! print:bg-white! print:p-0!">
			<h1 className="sr-only">{heading}</h1>
			{status === 'loading' ? (
				<CvStateCard
					kind="loading"
					title="Loading Published CV"
					description="Fetching the latest published snapshot for this CV."
					className="my-auto"
				/>
			) : isEmpty ? (
				<CvStateCard
					kind="empty"
					title="No Published CV Yet"
					description="The published snapshot is empty. Open the editor to start building the CV."
					className="my-auto"
				>
					<Button asChild size="sm">
						<a href="/editor">Open Editor</a>
					</Button>
				</CvStateCard>
			) : (
				<div className="flex w-full max-w-[210mm] flex-col items-center gap-4 min-[900px]:w-auto min-[900px]:max-w-none min-[900px]:gap-6 print:block! print:w-auto! print:max-w-none! print:gap-0!">
					{status === 'error' ? (
						<div
							className="flex w-full max-w-[560px] flex-wrap items-start gap-3 rounded-xl border border-destructive/30 bg-card px-4 py-3 text-left shadow-sm print:hidden"
							role="alert"
						>
							<WarningCircleIcon
								size={18}
								weight="fill"
								className="mt-0.5 shrink-0 text-destructive"
								aria-hidden="true"
							/>
							<div className="min-w-0 flex-1">
								<p className="text-[13px] font-semibold">Published CV Unavailable</p>
								<p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
									{error ?? PUBLISHED_CV_LOAD_ERROR} Showing the bundled fallback CV.
								</p>
							</div>
							<Button variant="outline" size="sm" className="h-7 px-2.5" onClick={retry}>
								<ArrowClockwiseIcon size={14} />
								Retry
							</Button>
						</div>
					) : null}
					<div
						ref={fit.containerRef}
						className="w-full max-w-[210mm] min-[900px]:w-auto print:w-auto! print:max-w-none!"
					>
						{resumeView}
					</div>
				</div>
			)}
			{status !== 'loading' && !isEmpty ? (
				<Button
					asChild
					size="lg"
					className="fixed right-4 bottom-4 z-50 h-11 gap-2 rounded-full px-4 text-[13px] font-semibold shadow-[0_10px_28px_-10px_oklch(0.22_0.025_258_/_55%)] sm:right-6 sm:bottom-6 print:hidden"
					title="Open the CV editor to build and download your own CV as a PDF. Drafts stay in your browser."
				>
					<a href="/editor">
						<PencilSimpleLineIcon size={16} weight="bold" aria-hidden="true" />
						Make Your Own CV
					</a>
				</Button>
			) : null}
		</main>
	);
}
