import { useId, type ReactElement } from 'react';
import { PlusIcon } from '@phosphor-icons/react';
import type { MoveDirection, SkillRow } from '@/types/cv';
import { Button } from '@/components/ui/button';
import { CvTextField } from '@/components/cv/editor/field';
import { CvOrderActions } from '@/components/cv/editor/order-actions';
import { cn } from '@/lib/utils';

/**
 * Props for the skills rows editor.
 */
export interface CvSkillsEditorProps {
	/** Current skill rows. */
	rows: SkillRow[];
	/** Applies a partial update to one row. */
	onChange(rowId: string, patch: Partial<SkillRow>): void;
	/** Moves a row within the list. */
	onMove(rowId: string, direction: MoveDirection): void;
	/** Appends a blank row. */
	onAdd(): void;
	/** Requests removal, confirmed by the parent panel. */
	onRequestRemove(row: SkillRow): void;
}

/**
 * Editor for the label and value rows in the skills section.
 *
 * @param props - Rows and row editing callbacks.
 * @returns Skills editor controls.
 */
export function CvSkillsEditor({
	rows,
	onChange,
	onMove,
	onAdd,
	onRequestRemove,
}: CvSkillsEditorProps): ReactElement {
	const idPrefix = useId();

	return (
		<div className="space-y-2.5">
			{rows.map((row, index) => {
				const isFirst = index === 0;
				const isLast = index === rows.length - 1;
				return (
					<div key={row.id} className="rounded-lg border border-border bg-background/60 p-3">
						<div className="flex items-start justify-between gap-2">
							<span
								className={cn(
									'min-w-0 text-[13px] font-medium break-words max-lg:text-sm',
									row.label.trim() ? 'text-foreground' : 'text-muted-foreground',
								)}
								title={row.label.trim() || 'New Row'}
							>
								{row.label.trim() || 'New Row'}
							</span>
							<CvOrderActions
								itemName="Skill Row"
								removeLabel="Remove Skill Row"
								removeTitle="Remove Row"
								canMoveUp={!isFirst}
								canMoveDown={!isLast}
								onMoveUp={() => onMove(row.id, 'up')}
								onMoveDown={() => onMove(row.id, 'down')}
								onRemove={() => onRequestRemove(row)}
							/>
						</div>
						<div className="mt-3 space-y-3">
							<CvTextField
								id={`${idPrefix}-${index}-label`}
								label="Label"
								value={row.label}
								placeholder="Technical Skills"
								onChange={(label) => onChange(row.id, { label })}
							/>
							<CvTextField
								id={`${idPrefix}-${index}-value`}
								label="Details"
								value={row.value}
								placeholder="Comma-separated skills"
								onChange={(value) => onChange(row.id, { value })}
								multiline
								inputClassName="min-h-16 text-[13px] leading-relaxed max-lg:text-base"
							/>
						</div>
					</div>
				);
			})}
			<Button variant="outline" size="sm" className="w-full border-dashed" onClick={onAdd}>
				<PlusIcon size={14} />
				Add Skill Row
			</Button>
		</div>
	);
}
