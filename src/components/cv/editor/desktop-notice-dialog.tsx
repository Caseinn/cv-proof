import type { ReactElement } from 'react';
import { MonitorIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';

/**
 * Props for the compact-viewport desktop recommendation dialog.
 */
export interface DesktopNoticeDialogProps {
	/** Whether the dialog is visible. */
	open: boolean;
	/** Closes the dialog and remembers the dismissal. */
	onDismiss(): void;
}

/**
 * Recommends desktop or laptop editing when the editor is opened on a narrow viewport.
 *
 * @param props - Visibility and dismissal handler.
 * @returns Dismissible recommendation dialog.
 */
export function DesktopNoticeDialog({ open, onDismiss }: DesktopNoticeDialogProps): ReactElement {
	return (
		<Dialog
			open={open}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) {
					onDismiss();
				}
			}}
		>
			<DialogContent className="sm:max-w-md print:hidden" overlayClassName="print:hidden">
				<DialogHeader className="gap-2">
					<span
						className="grid size-10 place-items-center rounded-full border border-border bg-muted text-muted-foreground"
						aria-hidden="true"
					>
						<MonitorIcon size={20} />
					</span>
					<DialogTitle className="text-base font-semibold">Best on a Desktop or Laptop</DialogTitle>
					<DialogDescription className="leading-relaxed">
						CV Proof is designed for precise A4 editing with the live preview and customizer side by side.
						Controls and page details can feel cramped on a phone or tablet.
					</DialogDescription>
				</DialogHeader>
				<p className="rounded-lg border border-border bg-muted/50 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
					You can keep editing here. Your draft stays in this browser and never changes the published CV at /.
				</p>
				<DialogFooter className="sm:justify-end">
					<Button onClick={onDismiss}>Continue on This Device</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
