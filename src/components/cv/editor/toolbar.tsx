import type { ReactElement } from 'react';
import {
	CheckCircleIcon,
	EyeIcon,
	InfoIcon,
	PrinterIcon,
	SlidersHorizontalIcon,
	WarningCircleIcon,
} from '@phosphor-icons/react';
import type { CvEditorPane } from '@/types/cv';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * Props for the top application bar.
 */
export interface CvToolbarProps {
	/** Whether the saved document finished loading. */
	hydrated: boolean;
	/** Whether the latest local save attempt failed. */
	storageError: boolean;
	/** Active pane in the compact editor layout. */
	mobilePane: CvEditorPane;
	/** Switches the active pane in the compact editor layout. */
	onTogglePane(): void;
	/** Opens the browser print dialog. */
	onPrint(): void;
}

/**
 * Top application bar with brand, save status, and print action.
 *
 * @param props - Persistence status, compact pane state, and print handler.
 * @returns Header element.
 */
export function CvToolbar({
	hydrated,
	storageError,
	mobilePane,
	onTogglePane,
	onPrint,
}: CvToolbarProps): ReactElement {
	const statusLabel = hydrated ? (storageError ? 'Not Saved' : 'Draft Saved') : 'Loading';
	const statusTitle = storageError
		? 'Local storage is unavailable. Export a backup from the Data tab.'
		: 'Draft changes are saved in this browser. Publish from Data to update the public CV.';

	return (
		<header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-[color:color-mix(in_oklch,var(--card)_94%,transparent)] px-4 backdrop-blur-[8px] sm:px-6 print:hidden">
			<a
				href="/"
				className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
				title="Open Public CV"
				aria-label="CV Proof — Open Public CV"
			>
				<img src="/favicon.svg" alt="" className="size-7 shrink-0 max-lg:size-8" aria-hidden="true" />
				<span className="hidden text-[15px] font-semibold tracking-[-0.02em] max-lg:text-base sm:inline">
					CV Proof
				</span>
				<span className="hidden items-center gap-1.5 font-mono text-[10px] tracking-[0.04em] text-muted-foreground sm:inline-flex">
					<span className="h-3 w-px bg-border" aria-hidden="true" />
					ATS CV Editor
				</span>
			</a>
			<div className="flex items-center gap-1.5 sm:gap-2">
				<span
					className={cn(
						'hidden items-center gap-1.5 font-mono text-[10px] tracking-[0.04em] md:inline-flex',
						storageError ? 'text-destructive' : 'text-muted-foreground',
					)}
					title={statusTitle}
				>
					{storageError ? (
						<WarningCircleIcon size={14} />
					) : (
						<CheckCircleIcon size={14} weight={hydrated ? 'fill' : 'regular'} />
					)}
					{statusLabel}
				</span>
				<Button
					variant="ghost"
					size="sm"
					asChild
					className="h-9 px-2 text-[13px] text-muted-foreground hover:text-foreground lg:h-7 lg:px-2"
				>
					<a href="/about" aria-label="About CV Proof" title="About CV Proof">
						<InfoIcon size={16} />
						<span className="hidden sm:inline">About</span>
					</a>
				</Button>
				<Button variant="outline" size="sm" className="h-9 px-3 text-[13px] lg:hidden" onClick={onTogglePane}>
					{mobilePane === 'preview' ? <SlidersHorizontalIcon size={15} /> : <EyeIcon size={15} />}
					{mobilePane === 'preview' ? 'Customize' : 'Preview'}
				</Button>
				<Button
					size="lg"
					className="h-8 px-3 text-[13px] font-semibold max-lg:h-9"
					data-tour="save-pdf"
					onClick={onPrint}
					title="Opens the print dialog. Choose Save as PDF as the destination."
				>
					<PrinterIcon size={15} weight="fill" />
					Save PDF
				</Button>
			</div>
		</header>
	);
}
