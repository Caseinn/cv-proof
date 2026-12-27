import { useState, type CSSProperties, type ReactElement } from 'react';
import { WarningCircleIcon } from '@phosphor-icons/react';
import type { CvCustomizerTab, CvEditorPane } from '@/types/cv';
import { TooltipProvider } from '@/components/ui/tooltip';
import { CvCustomizer } from '@/components/cv/editor/customizer';
import { DesktopNoticeDialog } from '@/components/cv/editor/desktop-notice-dialog';
import { CvOnboardingTour } from '@/components/cv/editor/onboarding-tour';
import { CvPreview } from '@/components/cv/editor/preview';
import { CvStateCard } from '@/components/cv/state-card';
import { CvToolbar } from '@/components/cv/editor/toolbar';
import { useCvDocument } from '@/hooks/cv/use-document';
import { useEditorExperience } from '@/hooks/cv/use-editor-experience';
import { useEditorSplit } from '@/hooks/cv/use-editor-split';
import { MAX_EDITOR_SPLIT_PERCENT, MIN_EDITOR_SPLIT_PERCENT } from '@/lib/cv/editor-layout';
import { editorTitle } from '@/lib/site/branding';
import { cn } from '@/lib/utils';

/**
 * Top-level CV editor that wires the document store to preview and customizer.
 *
 * @returns Complete application shell.
 */
export function CvApp(): ReactElement {
	const cv = useCvDocument();
	const split = useEditorSplit();
	const experience = useEditorExperience(cv.hydrated);
	const [mobilePane, setMobilePane] = useState<CvEditorPane>('preview');
	const [customizerTab, setCustomizerTab] = useState<CvCustomizerTab>('content');
	const mainStyle = { '--editor-width': `${split.editorPercent}%` } as CSSProperties;
	const handlePrint = (): void => {
		window.print();
	};
	const handleTogglePane = (): void => {
		setMobilePane((current) => (current === 'preview' ? 'customizer' : 'preview'));
	};
	const handleTourClose = (): void => {
		experience.completeTour();
		setCustomizerTab('content');
		setMobilePane('preview');
	};

	return (
		<TooltipProvider>
			<div className="flex h-dvh flex-col overflow-hidden bg-background print:block print:h-auto! print:min-h-0! print:overflow-visible! print:bg-white!">
				<h1 className="sr-only">{editorTitle}</h1>
				<CvToolbar
					hydrated={cv.hydrated}
					storageError={cv.storageError}
					mobilePane={mobilePane}
					onTogglePane={handleTogglePane}
					onPrint={handlePrint}
				/>
				{cv.hydrated && cv.storageError ? (
					<div
						className="flex flex-wrap items-center gap-2 border-b border-destructive/30 bg-destructive/5 px-4 py-2 text-xs leading-relaxed text-destructive print:hidden"
						role="alert"
					>
						<WarningCircleIcon size={15} weight="fill" className="shrink-0" aria-hidden="true" />
						<p>
							<span className="font-semibold">Draft Could Not Be Saved.</span> This browser refused to store
							changes. Export a backup from the Data tab.
						</p>
					</div>
				) : null}
				{cv.hydrated ? (
					<main
						ref={split.mainRef}
						className={cn(
							'group flex min-h-0 flex-1 flex-col overflow-hidden lg:grid lg:grid-cols-[minmax(0,1fr)_10px_minmax(0,var(--editor-width))] lg:grid-rows-[minmax(0,1fr)] print:block!',
							split.isResizing && 'cursor-col-resize select-none',
						)}
						data-resizing={split.isResizing ? 'true' : 'false'}
						style={mainStyle}
					>
						<div
							className={cn(
								'min-h-0 min-w-0 flex-1 flex-col lg:contents print:contents',
								mobilePane === 'preview' ? 'flex' : 'hidden',
							)}
						>
							<CvPreview data={cv.document.data} config={cv.document.config} />
						</div>
						<div
							className="relative hidden min-h-0 touch-none items-center justify-center border-x border-border bg-[color:color-mix(in_oklch,var(--card)_90%,var(--desk))] p-0 text-muted-foreground transition-colors duration-150 select-none group-data-[resizing=true]:bg-secondary group-data-[resizing=true]:text-ring after:h-[34px] after:w-0.5 after:rounded-full after:[background-image:linear-gradient(to_bottom,currentColor_0_2px,transparent_2px_6px)] after:[background-size:2px_6px] after:[background-repeat:repeat-y] after:opacity-55 after:content-[''] hover:bg-secondary hover:text-foreground focus-visible:[outline:2px_solid_var(--ring)] focus-visible:[-outline-offset:2px] lg:flex print:hidden"
							role="separator"
							aria-orientation="vertical"
							aria-label="Resize Editor Panel"
							aria-controls="customizer"
							aria-valuemin={MIN_EDITOR_SPLIT_PERCENT}
							aria-valuemax={MAX_EDITOR_SPLIT_PERCENT}
							aria-valuenow={split.editorPercent}
							tabIndex={0}
							title="Drag to Resize, Double-Click to Reset"
							onPointerDown={split.handlePointerDown}
							onKeyDown={split.handleKeyDown}
							onDoubleClick={split.handleDoubleClick}
						/>
						<div
							className={cn(
								'min-h-0 min-w-0 flex-1 flex-col lg:contents print:contents',
								mobilePane === 'customizer' ? 'flex' : 'hidden',
							)}
						>
							<CvCustomizer cv={cv} activeTab={customizerTab} onTabChange={setCustomizerTab} />
						</div>
					</main>
				) : (
					<main
						className="flex min-h-0 flex-1 items-center justify-center bg-background p-6 print:hidden"
						aria-busy="true"
					>
						<CvStateCard
							kind="loading"
							title="Loading Draft"
							description="Restoring your local draft from this browser."
						/>
					</main>
				)}
				<DesktopNoticeDialog open={experience.noticeOpen} onDismiss={experience.dismissNotice} />
				<CvOnboardingTour
					open={experience.tourOpen}
					activePane={mobilePane}
					onRequestPane={setMobilePane}
					onRequestTab={setCustomizerTab}
					onClose={handleTourClose}
				/>
			</div>
		</TooltipProvider>
	);
}
