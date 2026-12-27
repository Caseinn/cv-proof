import type { ReactElement, ReactNode } from 'react';

/**
 * Props for a titled group of controls inside a customizer tab.
 */
export interface CvPanelGroupProps {
	/** Title Case group heading. */
	title: string;
	/** Optional explanatory line below the heading. */
	description?: string;
	/** Optional action rendered beside the heading. */
	action?: ReactNode;
	/** Controls inside the group. */
	children: ReactNode;
}

/**
 * Visual grouping for related customizer controls.
 *
 * @param props - Group title, optional description, action, and content.
 * @returns Group section.
 */
export function CvPanelGroup({ title, description, action, children }: CvPanelGroupProps): ReactElement {
	return (
		<section className="space-y-3">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="min-w-0 space-y-1">
					<h3 className="font-mono text-[11px] font-medium tracking-[0.02em] text-muted-foreground">
						{title}
					</h3>
					{description ? (
						<p className="text-xs leading-relaxed text-muted-foreground max-lg:text-[13px]">{description}</p>
					) : null}
				</div>
				{action ? <div className="w-full shrink-0 lg:w-auto">{action}</div> : null}
			</div>
			{children}
		</section>
	);
}
