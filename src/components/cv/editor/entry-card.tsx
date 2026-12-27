import { useId, type ReactElement } from 'react';
import { PlusIcon, XIcon } from '@phosphor-icons/react';
import type { CvConfig, CvEntry, CvEntrySectionId, MoveDirection } from '@/types/cv';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CvEntryDatesEditor } from '@/components/cv/editor/entry-dates-editor';
import { CvTextField } from '@/components/cv/editor/field';
import { CvOrderActions } from '@/components/cv/editor/order-actions';
import { formatEntryPeriod } from '@/lib/cv/dates';
import { getEntryHeadingText } from '@/lib/cv/format';
import { getSectionDefinition, getSectionFieldConfig } from '@/lib/cv/sections';
import { cn } from '@/lib/utils';

/**
 * Props for one editable entry card.
 */
export interface CvEntryCardProps {
	/** Section that owns the entry. */
	section: CvEntrySectionId;
	/** Entry values. */
	entry: CvEntry;
	/** Zero-based position within the section. */
	index: number;
	/** Total entries in the section. */
	count: number;
	/** Document configuration used to resolve section fields. */
	config: CvConfig;
	/** Applies a partial entry update. */
	onChange(patch: Partial<CvEntry>): void;
	/** Moves the entry within its section. */
	onMove(direction: MoveDirection): void;
	/** Requests removal, confirmed by the parent panel. */
	onRequestRemove(): void;
}

/**
 * Card with labeled fields and bullets for a single CV entry.
 *
 * @param props - Entry values and editing callbacks.
 * @returns Entry card element.
 */
export function CvEntryCard({
	section,
	entry,
	index,
	count,
	config,
	onChange,
	onMove,
	onRequestRemove,
}: CvEntryCardProps): ReactElement {
	const idPrefix = useId();
	const fields = getSectionFieldConfig(config, section);
	const supportsBullets = getSectionDefinition(config, section).bullets;
	const heading = getEntryHeadingText(section, entry) || formatEntryPeriod(entry);
	const isFirst = index === 0;
	const isLast = index === count - 1;

	const updateBullet = (bulletIndex: number, value: string): void => {
		onChange({
			bullets: entry.bullets.map((bullet, current) => (current === bulletIndex ? value : bullet)),
		});
	};

	const addBullet = (): void => {
		onChange({ bullets: [...entry.bullets, ''] });
	};

	const removeBullet = (bulletIndex: number): void => {
		onChange({ bullets: entry.bullets.filter((_, current) => current !== bulletIndex) });
	};

	return (
		<div className="rounded-lg border border-border bg-background/60 p-3">
			<div className="flex items-start justify-between gap-2">
				<span
					className={cn(
						'min-w-0 text-[13px] font-medium break-words max-lg:text-sm',
						heading ? 'text-foreground' : 'text-muted-foreground',
					)}
					title={heading || 'New Entry'}
				>
					{heading || 'New Entry'}
				</span>
				<CvOrderActions
					itemName="Entry"
					removeLabel="Remove Entry"
					canMoveUp={!isFirst}
					canMoveDown={!isLast}
					onMoveUp={() => onMove('up')}
					onMoveDown={() => onMove('down')}
					onRemove={onRequestRemove}
				/>
			</div>
			<div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3">
				{fields.map((field) =>
					field.kind === 'dates' ? (
						<CvEntryDatesEditor
							key={field.field}
							entry={entry}
							kind={section === 'certifications' ? 'certification' : 'range'}
							label={field.label}
							onChange={onChange}
							className={field.wide ? 'col-span-full' : undefined}
						/>
					) : (
						<CvTextField
							key={field.field}
							id={`${idPrefix}-${field.field}`}
							label={field.label}
							value={entry[field.field]}
							placeholder={field.placeholder}
							onChange={(value) => onChange({ [field.field]: value })}
							multiline={field.kind === 'textarea'}
							className={field.wide ? 'col-span-full' : undefined}
							inputClassName={
								field.kind === 'textarea'
									? 'min-h-16 text-[13px] leading-relaxed max-lg:text-base'
									: undefined
							}
						/>
					),
				)}
			</div>
			{supportsBullets ? (
				<div className="mt-3 space-y-2 border-t border-border/70 pt-3">
					<span className="block text-[13px] font-medium max-lg:text-sm">Bullets</span>
					{entry.bullets.map((bullet, bulletIndex) => (
						<div key={bulletIndex} className="flex items-start gap-1.5">
							<Textarea
								value={bullet}
								placeholder="Describe an outcome or contribution."
								onChange={(event) => updateBullet(bulletIndex, event.target.value)}
								className="min-h-[56px] text-[13px] leading-relaxed max-lg:text-base"
								aria-label={`Bullet ${bulletIndex + 1}`}
							/>
							<Button
								variant="ghost"
								size="icon-sm"
								className="mt-0.5 text-muted-foreground hover:text-destructive"
								onClick={() => removeBullet(bulletIndex)}
								aria-label={`Remove Bullet ${bulletIndex + 1}`}
								title="Remove Bullet"
							>
								<XIcon size={14} />
							</Button>
						</div>
					))}
					<Button variant="outline" size="sm" className="w-full border-dashed" onClick={addBullet}>
						<PlusIcon size={14} />
						Add Bullet
					</Button>
				</div>
			) : null}
		</div>
	);
}
