import type { ReactElement, ReactNode } from 'react';
import { CircleNotchIcon, FileTextIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

/**
 * Kind of application state presented by the shared state card.
 */
export type CvStateKind = 'loading' | 'error' | 'empty';

/**
 * Props for the shared loading, error, or empty state card.
 */
export interface CvStateCardProps {
	/** Visual tone and icon used for the state. */
	kind: CvStateKind;
	/** Title Case heading for the state. */
	title: string;
	/** Short explanation of the state and next step. */
	description: string;
	/** Optional actions rendered below the explanation. */
	children?: ReactNode;
	/** Extra classes for placement in a specific surface. */
	className?: string;
}

/**
 * Renders a centered loading, error, or empty state panel.
 *
 * @param props - State kind, copy, actions, and layout classes.
 * @returns State card element.
 */
export function CvStateCard({
	kind,
	title,
	description,
	children,
	className,
}: CvStateCardProps): ReactElement {
	const Icon = kind === 'loading' ? CircleNotchIcon : kind === 'error' ? WarningCircleIcon : FileTextIcon;
	const role = kind === 'error' ? 'alert' : kind === 'loading' ? 'status' : undefined;

	return (
		<div
			role={role}
			aria-busy={kind === 'loading' ? true : undefined}
			className={cn(
				'flex w-full max-w-md flex-col items-center rounded-2xl border border-border bg-card px-6 py-10 text-center shadow-sm',
				className,
			)}
		>
			<span
				className={cn(
					'grid size-11 shrink-0 place-items-center rounded-full border',
					kind === 'error'
						? 'border-destructive/30 bg-destructive/10 text-destructive'
						: 'border-border bg-muted text-muted-foreground',
				)}
				aria-hidden="true"
			>
				<Icon
					size={22}
					weight={kind === 'error' ? 'fill' : 'regular'}
					className={kind === 'loading' ? 'animate-spin' : undefined}
				/>
			</span>
			<h2 className="mt-4 text-base font-semibold tracking-[-0.01em] text-card-foreground">{title}</h2>
			<p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">{description}</p>
			{children ? (
				<div className="mt-5 flex flex-wrap items-center justify-center gap-2">{children}</div>
			) : null}
		</div>
	);
}
