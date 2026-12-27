import { useRef, useState, type ChangeEvent, type ReactElement } from 'react';
import { DownloadSimpleIcon, FileArrowUpIcon, PlusIcon, WarningCircleIcon } from '@phosphor-icons/react';
import type { CvDocument, CvDocumentActions } from '@/types/cv';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { CvPanelGroup } from '@/components/cv/editor/panel-group';
import { CvPanelIntro } from '@/components/cv/editor/panel-intro';
import { createBlankDocument, createSampleDocument } from '@/lib/cv/defaults';
import { downloadJsonFile } from '@/lib/cv/download';
import { buildBackupFileName } from '@/lib/cv/format';
import { parseCvDocument } from '@/lib/cv/storage';

/**
 * Props for the data and backup customizer tab.
 */
export interface CvDataPanelProps {
	/** Current draft document. */
	document: CvDocument;
	/** Whether the draft finished loading. */
	hydrated: boolean;
	/** Whether the latest local draft save attempt failed. */
	storageError: boolean;
	/** Document mutation actions. */
	actions: CvDocumentActions;
}

/**
 * Data tab with local draft backup, starters, and publishing guidance.
 *
 * @param props - Document, persistence status, and mutation actions.
 * @returns Draft, starter, and publishing panel.
 */
export function CvDataPanel({ document, hydrated, storageError, actions }: CvDataPanelProps): ReactElement {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [error, setError] = useState<string | null>(null);
	const [notice, setNotice] = useState<string | null>(null);
	const [blankOpen, setBlankOpen] = useState(false);

	const clearFeedback = (): void => {
		setError(null);
		setNotice(null);
	};

	const handleExport = (): void => {
		downloadJsonFile(buildBackupFileName(document.data.header.name), document);
	};

	const handleImportFile = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
		const file = event.target.files?.[0];
		event.target.value = '';
		if (!file) {
			return;
		}
		clearFeedback();
		try {
			const parsed = parseCvDocument(await file.text());
			if (!parsed) {
				setError('That file isn’t a CV Proof backup. Choose a JSON file exported from this app.');
				return;
			}
			actions.replaceDocument(parsed);
			setNotice('Backup imported. Changes are saved as a local draft.');
		} catch {
			setError('That file couldn’t be read. Choose a JSON backup exported from this app.');
		}
	};

	const handleLoadSample = (): void => {
		clearFeedback();
		actions.replaceDocument(createSampleDocument());
		setNotice('Sample CV loaded into this draft.');
	};

	const handleStartBlank = (): void => {
		clearFeedback();
		actions.replaceDocument(createBlankDocument());
		setBlankOpen(false);
		setNotice('Blank CV started.');
	};

	return (
		<div className="space-y-5">
			<CvPanelIntro
				title="Data"
				description="Your edits save as a draft in this browser. Export a backup or load a starter."
			/>
			<CvPanelGroup
				title="Local Draft"
				description="Changes save in this browser as a draft. They do not change the public CV at / unless you publish them."
			>
				<div className="grid grid-cols-[repeat(auto-fit,minmax(132px,1fr))] gap-2">
					<Button
						variant="outline"
						size="sm"
						className="h-auto min-h-8 justify-center py-1.5"
						onClick={handleExport}
						disabled={!hydrated}
					>
						<DownloadSimpleIcon size={14} />
						Export JSON
					</Button>
					<Button
						variant="outline"
						size="sm"
						className="h-auto min-h-8 justify-center py-1.5"
						onClick={() => fileInputRef.current?.click()}
						disabled={!hydrated}
					>
						<FileArrowUpIcon size={14} />
						Import JSON
					</Button>
				</div>
				<Input
					ref={fileInputRef}
					type="file"
					accept="application/json,.json"
					className="hidden"
					onChange={handleImportFile}
				/>
			</CvPanelGroup>

			<CvPanelGroup
				title="Load Starter"
				description="Load a sample in the same ATS style or clear back to a blank draft."
			>
				<div className="grid grid-cols-2 gap-2">
					<Button
						variant="outline"
						size="sm"
						className="h-auto min-h-8 justify-center py-1.5"
						onClick={handleLoadSample}
						disabled={!hydrated}
					>
						Load Sample CV
					</Button>
					<Button
						variant="outline"
						size="sm"
						className="h-auto min-h-8 justify-center border-dashed py-1.5"
						onClick={() => setBlankOpen(true)}
						disabled={!hydrated}
					>
						<PlusIcon size={14} />
						Start Blank CV
					</Button>
				</div>
				{error ? (
					<p className="text-xs leading-relaxed text-destructive" role="alert">
						{error}
					</p>
				) : null}
				{notice ? (
					<p className="text-xs leading-relaxed text-muted-foreground" role="status">
						{notice}
					</p>
				) : null}
			</CvPanelGroup>

			{storageError ? (
				<p
					className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-xs leading-relaxed text-destructive"
					role="alert"
				>
					<WarningCircleIcon size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
					<span>
						This browser refused to save changes (storage is full or blocked). Export a JSON backup to keep
						your work.
					</span>
				</p>
			) : null}

			<div className="rounded-lg border border-dashed border-border px-3 py-2.5">
				<p className="text-[13px] font-medium">Publishing</p>
				<p className="mt-1 text-xs leading-relaxed text-muted-foreground max-lg:text-[13px]">
					The public page at / reads public/cv.json. To publish this draft, export it as JSON, replace that
					file, then deploy the site.
				</p>
			</div>

			<p className="border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground max-lg:text-[13px]">
				Drafts stay on this device. The public page only shows the published cv.json file from this site.
			</p>

			<Dialog open={blankOpen} onOpenChange={setBlankOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Start a Blank CV?</DialogTitle>
						<DialogDescription>
							This replaces your current draft with an empty A4 CV. Export a backup first if you want to keep
							it.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<DialogClose asChild>
							<Button variant="outline">Cancel</Button>
						</DialogClose>
						<Button variant="destructive" onClick={handleStartBlank}>
							Start Blank CV
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
