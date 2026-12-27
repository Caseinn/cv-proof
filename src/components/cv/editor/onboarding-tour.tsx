import { useEffect, useRef, useState, type CSSProperties, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import type { CvCustomizerTab, CvEditorPane } from '@/types/cv';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface TourStep {
	title: string;
	body: string;
	target: string;
	pane: CvEditorPane;
	tab?: CvCustomizerTab;
}

interface TourRect {
	top: number;
	left: number;
	width: number;
	height: number;
	bottom: number;
	radius: string;
}

interface TourViewport {
	width: number;
	height: number;
}

const TOUR_STEPS: readonly TourStep[] = [
	{
		title: 'Welcome to CV Proof',
		body: 'This is your live A4 preview. Every edit appears here instantly, and the zoom controls above help you inspect details.',
		target: '[data-tour="preview"]',
		pane: 'preview',
	},
	{
		title: 'Write Your Content',
		body: 'Use Content to edit your header, summary, skills, and entries. Changes save automatically in this browser.',
		target: '[data-tour="tab-content"]',
		pane: 'customizer',
		tab: 'content',
	},
	{
		title: 'Organize Sections',
		body: 'Use Sections to rename, reorder, show, hide, add, or delete sections and control what appears on the sheet.',
		target: '[data-tour="tab-sections"]',
		pane: 'customizer',
		tab: 'sections',
	},
	{
		title: 'Design Your Layout',
		body: 'Use Design to tune fonts, spacing, colors, headings, photo visibility, and A4 margins.',
		target: '[data-tour="tab-design"]',
		pane: 'customizer',
		tab: 'design',
	},
	{
		title: 'Manage Draft and Data',
		body: 'Data holds JSON backup, sample and blank starters, and publishing notes. Export a backup before switching devices or clearing this browser.',
		target: '[data-tour="tab-data"]',
		pane: 'customizer',
		tab: 'data',
	},
	{
		title: 'Save Your CV as PDF',
		body: 'Choose Save PDF to open the print dialog, then pick Save as PDF as the destination. Your draft never changes the published CV at /.',
		target: '[data-tour="save-pdf"]',
		pane: 'preview',
	},
];

/**
 * Props for the editor onboarding tour.
 */
export interface CvOnboardingTourProps {
	/** Whether the tour is visible. */
	open: boolean;
	/** Active workspace pane in the compact editor layout. */
	activePane: CvEditorPane;
	/** Switches the compact workspace pane. */
	onRequestPane(pane: CvEditorPane): void;
	/** Switches the active customizer tab. */
	onRequestTab(tab: CvCustomizerTab): void;
	/** Closes the tour and remembers completion or dismissal. */
	onClose(): void;
}

function getCardStyle(target: TourRect | null, viewport: TourViewport): CSSProperties {
	const margin = 16;
	const width = viewport.width > 0 ? Math.min(360, viewport.width - margin * 2) : 320;
	if (!target || viewport.width <= 0) {
		return { left: margin, bottom: margin, width };
	}
	const maxLeft = Math.max(margin, viewport.width - width - margin);
	const left = Math.min(maxLeft, Math.max(margin, target.left + target.width / 2 - width / 2));
	const roomBelow = viewport.height - target.bottom - margin;
	const roomAbove = target.top - margin;
	if (roomBelow >= 260) {
		return { top: target.bottom + 12, left, width };
	}
	if (roomAbove >= 260) {
		return { bottom: viewport.height - target.top + 12, left, width };
	}
	return { left, bottom: margin, width };
}

/**
 * First-run guided tour highlighting the live preview, customizer tabs, and PDF action.
 *
 * @param props - Open state, pane and tab callbacks, and close handler.
 * @returns Portaled tour dialog with highlighted target.
 */
export function CvOnboardingTour({
	open,
	activePane,
	onRequestPane,
	onRequestTab,
	onClose,
}: CvOnboardingTourProps): ReactElement {
	const [index, setIndex] = useState(0);
	const [target, setTarget] = useState<TourRect | null>(null);
	const nextButtonRef = useRef<HTMLButtonElement>(null);
	const [viewport, setViewport] = useState<TourViewport>(() =>
		typeof window === 'undefined'
			? { width: 0, height: 0 }
			: { width: window.innerWidth, height: window.innerHeight },
	);
	const step = TOUR_STEPS[index];

	useEffect(() => {
		if (!open) {
			setIndex(0);
		}
	}, [open]);

	useEffect(() => {
		if (!open) {
			return;
		}
		onRequestPane(step.pane);
		if (step.tab) {
			onRequestTab(step.tab);
		}
	}, [open, step, onRequestPane, onRequestTab]);

	useEffect(() => {
		if (!open) {
			setTarget(null);
			return;
		}
		const node = document.querySelector<HTMLElement>(step.target);
		if (!node) {
			setTarget(null);
			return;
		}
		const measure = (): void => {
			const rect = node.getBoundingClientRect();
			const radius = window.getComputedStyle(node).borderRadius;
			setViewport({ width: window.innerWidth, height: window.innerHeight });
			if (rect.width > 0 && rect.height > 0) {
				setTarget({
					top: rect.top,
					left: rect.left,
					width: rect.width,
					height: rect.height,
					bottom: rect.bottom,
					radius,
				});
			} else {
				setTarget(null);
			}
		};
		node.scrollIntoView({ block: 'nearest', inline: 'nearest' });
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(node);
		window.addEventListener('resize', measure);
		window.addEventListener('scroll', measure, true);
		return () => {
			observer.disconnect();
			window.removeEventListener('resize', measure);
			window.removeEventListener('scroll', measure, true);
		};
	}, [open, step, activePane]);

	if (!open) {
		return <></>;
	}

	const cardStyle = getCardStyle(target, viewport);
	const highlightStyle: CSSProperties | undefined = target
		? {
				top: target.top,
				left: target.left,
				width: target.width,
				height: target.height,
				borderRadius: target.radius,
			}
		: undefined;
	const isLastStep = index === TOUR_STEPS.length - 1;
	const highlight =
		target && typeof document !== 'undefined'
			? createPortal(
					<div
						className="pointer-events-none fixed z-[71] shadow-[0_0_0_9999px_oklch(0.15_0.02_258_/_55%)] ring-2 ring-[var(--brand)] transition-[top,left,width,height,border-radius] duration-200 ease-out motion-reduce:transition-none print:hidden"
						style={highlightStyle}
						aria-hidden="true"
					/>,
					document.body,
				)
			: null;

	const handleNext = (): void => {
		if (isLastStep) {
			onClose();
			return;
		}
		setIndex((current) => current + 1);
	};

	const handleBack = (): void => {
		setIndex((current) => Math.max(0, current - 1));
	};

	return (
		<>
			{highlight}
			<Dialog
				open={open}
				onOpenChange={(nextOpen) => {
					if (!nextOpen) {
						onClose();
					}
				}}
			>
				<DialogContent
					showCloseButton={false}
					className="top-auto left-0 z-[72] max-w-none translate-x-0 translate-y-0 gap-3 p-4 shadow-2xl ring-1 ring-foreground/10 sm:max-w-none print:hidden"
					overlayClassName="z-[70] bg-transparent! backdrop-blur-none! supports-backdrop-filter:backdrop-blur-none! print:hidden"
					style={cardStyle}
					onOpenAutoFocus={(event) => {
						event.preventDefault();
						nextButtonRef.current?.focus();
					}}
					onInteractOutside={(event) => {
						event.preventDefault();
					}}
				>
					<DialogHeader className="gap-1.5">
						<p className="m-0 font-mono text-[10px] tracking-[0.06em] text-muted-foreground uppercase">
							Step {index + 1} of {TOUR_STEPS.length}
						</p>
						<DialogTitle className="text-[15px] leading-snug font-semibold">{step.title}</DialogTitle>
						<DialogDescription className="text-[13px] leading-relaxed">{step.body}</DialogDescription>
					</DialogHeader>
					<div className="flex items-center justify-between gap-2">
						<Button variant="ghost" size="sm" onClick={onClose}>
							Skip Tour
						</Button>
						<div className="flex items-center gap-1.5">
							{index > 0 ? (
								<Button variant="outline" size="sm" onClick={handleBack}>
									Back
								</Button>
							) : null}
							<Button ref={nextButtonRef} size="sm" onClick={handleNext}>
								{isLastStep ? 'Finish' : 'Next'}
							</Button>
						</div>
					</div>
				</DialogContent>
			</Dialog>
		</>
	);
}
