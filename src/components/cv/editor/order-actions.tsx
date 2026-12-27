import type { ReactElement } from 'react';
import { ArrowDownIcon, ArrowUpIcon, TrashIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';

/**
 * Props for the shared move and remove controls on an ordered editor item.
 */
export interface CvOrderActionsProps {
	/** Singular item name used in accessible move labels, such as "Entry". */
	itemName: string;
	/** Accessible label for the remove action, such as "Remove Entry". */
	removeLabel: string;
	/** Tooltip for the remove action, falling back to removeLabel. */
	removeTitle?: string;
	/** Whether the item can move up. */
	canMoveUp: boolean;
	/** Whether the item can move down. */
	canMoveDown: boolean;
	/** Moves the item one position up. */
	onMoveUp(): void;
	/** Moves the item one position down. */
	onMoveDown(): void;
	/** Requests removal of the item. */
	onRemove(): void;
}

/**
 * Renders move-up, move-down, and remove buttons for an ordered editor item.
 *
 * @param props - Item labels, movement bounds, and callbacks.
 * @returns Icon button group.
 */
export function CvOrderActions({
	itemName,
	removeLabel,
	removeTitle = removeLabel,
	canMoveUp,
	canMoveDown,
	onMoveUp,
	onMoveDown,
	onRemove,
}: CvOrderActionsProps): ReactElement {
	return (
		<div className="flex shrink-0 items-center gap-0.5">
			<Button
				variant="ghost"
				size="icon-xs"
				onClick={onMoveUp}
				disabled={!canMoveUp}
				aria-label={`Move ${itemName} Up`}
				title="Move Up"
			>
				<ArrowUpIcon size={13} />
			</Button>
			<Button
				variant="ghost"
				size="icon-xs"
				onClick={onMoveDown}
				disabled={!canMoveDown}
				aria-label={`Move ${itemName} Down`}
				title="Move Down"
			>
				<ArrowDownIcon size={13} />
			</Button>
			<Button
				variant="ghost"
				size="icon-xs"
				onClick={onRemove}
				aria-label={removeLabel}
				title={removeTitle}
				className="text-muted-foreground hover:text-destructive"
			>
				<TrashIcon size={13} />
			</Button>
		</div>
	);
}
