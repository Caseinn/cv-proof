import type { ReactElement } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

/**
 * Props for a labeled single-line or multi-line text control.
 */
export interface CvTextFieldProps {
	/** Element id used to link the label and control. */
	id: string;
	/** Field label. */
	label: string;
	/** Current value. */
	value: string;
	/** Placeholder text. */
	placeholder?: string;
	/** Called with the new value on each edit. */
	onChange(value: string): void;
	/** Render a textarea instead of an input. */
	multiline?: boolean;
	/** Helper text below the control. */
	hint?: string;
	/** Extra classes for the field wrapper. */
	className?: string;
	/** Extra classes for the input or textarea. */
	inputClassName?: string;
}

/**
 * Labeled text control used across the customizer panels.
 *
 * @param props - Field configuration and value handlers.
 * @returns Field wrapper with label and control.
 */
export function CvTextField({
	id,
	label,
	value,
	placeholder,
	onChange,
	multiline = false,
	hint,
	className,
	inputClassName,
}: CvTextFieldProps): ReactElement {
	return (
		<div className={cn('space-y-1.5', className)}>
			<Label htmlFor={id}>{label}</Label>
			{multiline ? (
				<Textarea
					id={id}
					value={value}
					placeholder={placeholder}
					onChange={(event) => onChange(event.target.value)}
					className={inputClassName}
				/>
			) : (
				<Input
					id={id}
					value={value}
					placeholder={placeholder}
					onChange={(event) => onChange(event.target.value)}
					className={inputClassName}
				/>
			)}
			{hint ? (
				<p className="text-xs leading-relaxed text-muted-foreground max-lg:text-[13px]">{hint}</p>
			) : null}
		</div>
	);
}
