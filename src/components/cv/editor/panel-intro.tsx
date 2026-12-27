import type { ReactElement } from 'react';

/**
 * Props for the heading shown at the top of a customizer tab.
 */
export interface CvPanelIntroProps {
	/** Title Case tab title. */
	title: string;
	/** Short explanation of what the tab controls and how it fits the workflow. */
	description: string;
}

/**
 * Compact header that explains the purpose of the active customizer tab.
 *
 * @param props - Title and explanation.
 * @returns Intro block for a customizer panel.
 */
export function CvPanelIntro({ title, description }: CvPanelIntroProps): ReactElement {
	return (
		<div className="space-y-1 border-b border-border pb-4">
			<h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground max-lg:text-base">
				{title}
			</h2>
			<p className="text-xs leading-relaxed text-muted-foreground max-lg:text-[13px]">{description}</p>
		</div>
	);
}
