import { useId, useState, type ComponentProps, type ReactElement } from 'react';
import { PlusIcon } from '@phosphor-icons/react';
import type { CvConfig, CvData, CvDocumentActions, CvSectionId, CvSectionKind } from '@/types/cv';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { CvOrderActions } from '@/components/cv/editor/order-actions';
import { CvPanelGroup } from '@/components/cv/editor/panel-group';
import { CvPanelIntro } from '@/components/cv/editor/panel-intro';
import {
	countSectionItems,
	getOrderedSections,
	getSectionDefinition,
	getSectionItemCountLabel,
	getSectionItemNoun,
	getSectionKind,
	getSectionTitle,
	isSectionHidden,
} from '@/lib/cv/sections';
import { cn } from '@/lib/utils';

/**
 * Props for the sections customizer tab.
 */
export interface CvSectionsPanelProps {
	/** Current CV content. */
	data: CvData;
	/** Current structure settings. */
	config: CvConfig;
	/** Document mutation actions. */
	actions: CvDocumentActions;
}

function getKindLabel(kind: CvSectionKind): string {
	return kind === 'skills' ? 'Skill Rows' : 'Entry List';
}

function getKindDescription(kind: CvSectionKind): string {
	return kind === 'skills'
		? 'Label and detail rows, just like the built-in Skills section.'
		: 'Dated items with titles, subtitles, and bullets. Fits projects, awards, publications, or volunteering.';
}

/**
 * Sections tab for adding, deleting, ordering, renaming, and hiding sections.
 *
 * @param props - Content, config, and mutation actions.
 * @returns Section structure panel.
 */
export function CvSectionsPanel({ data, config, actions }: CvSectionsPanelProps): ReactElement {
	const idPrefix = useId();
	const ordered = getOrderedSections(config);
	const [addOpen, setAddOpen] = useState(false);
	const [newTitle, setNewTitle] = useState('');
	const [newKind, setNewKind] = useState<CvSectionKind>('entries');
	const [pendingDelete, setPendingDelete] = useState<CvSectionId | null>(null);

	const pendingTitle = pendingDelete ? getSectionTitle(data, pendingDelete) : '';
	const pendingCount = pendingDelete ? countSectionItems(data, config, pendingDelete) : 0;
	const pendingNoun = pendingDelete ? getSectionItemNoun(config, pendingDelete, pendingCount) : 'entries';

	const resetAddForm = (): void => {
		setNewTitle('');
		setNewKind('entries');
	};

	const handleAddOpenChange = (open: boolean): void => {
		setAddOpen(open);
		if (!open) {
			resetAddForm();
		}
	};

	const handleAddSubmit: NonNullable<ComponentProps<'form'>['onSubmit']> = (event): void => {
		event.preventDefault();
		const title = newTitle.trim();
		if (!title) {
			return;
		}
		actions.addSection(title, newKind);
		setAddOpen(false);
		resetAddForm();
	};

	const confirmDelete = (): void => {
		if (!pendingDelete) {
			return;
		}
		actions.removeSection(pendingDelete);
		setPendingDelete(null);
	};

	return (
		<div className="space-y-5">
			<CvPanelIntro
				title="Sections"
				description="Decide which sections appear, their order, and their titles. Add custom sections here, then fill them in Content."
			/>
			<CvPanelGroup
				title="Order and Visibility"
				description="Hide or show sections, rename them, and move them up or down. Any section can be deleted."
				action={
					<Button
						variant="outline"
						size="sm"
						className="w-full justify-center lg:w-auto"
						onClick={() => setAddOpen(true)}
					>
						<PlusIcon size={14} />
						Add Section
					</Button>
				}
			>
				{ordered.length === 0 ? (
					<div className="rounded-lg border border-dashed border-border px-3 py-4 text-center">
						<p className="text-[13px] font-medium">No Sections Yet</p>
						<p className="mt-1 text-xs leading-relaxed text-muted-foreground">
							Add a section to build beyond the header.
						</p>
					</div>
				) : (
					<div className="space-y-2.5">
						{ordered.map((section, index) => {
							const hidden = isSectionHidden(config, section);
							const kind = getSectionKind(config, section);
							const titleId = `${idPrefix}-${section}-title`;
							const isFirst = index === 0;
							const isLast = index === ordered.length - 1;
							return (
								<div
									key={section}
									className={cn(
										'rounded-lg border border-border bg-background/60 p-3',
										hidden && 'opacity-60',
									)}
								>
									<div className="flex items-center gap-2">
										<Input
											id={titleId}
											value={data.sectionTitles[section] ?? ''}
											placeholder={getSectionDefinition(config, section).defaultTitle}
											onChange={(event) => actions.updateSectionTitle(section, event.target.value)}
											className="flex-1 font-medium lg:text-[13px]"
											aria-label={`Title for ${getSectionTitle(data, section)}`}
										/>
										<Switch
											checked={!hidden}
											onCheckedChange={() => actions.toggleSection(section)}
											aria-label={`Show ${getSectionTitle(data, section)} Section`}
											title={hidden ? 'Section Hidden' : 'Section Visible'}
										/>
									</div>
									<div className="mt-2 flex flex-wrap items-center justify-between gap-2">
										<p className="font-mono text-[10px] tracking-[0.04em] text-muted-foreground">
											{hidden ? 'Hidden' : 'Visible'} · {getKindLabel(kind)} ·{' '}
											{getSectionItemCountLabel(data, config, section)}
										</p>
										<CvOrderActions
											itemName="Section"
											removeLabel="Delete Section"
											canMoveUp={!isFirst}
											canMoveDown={!isLast}
											onMoveUp={() => actions.moveSection(section, 'up')}
											onMoveDown={() => actions.moveSection(section, 'down')}
											onRemove={() => setPendingDelete(section)}
										/>
									</div>
								</div>
							);
						})}
					</div>
				)}
			</CvPanelGroup>
			<div className="rounded-lg border border-dashed border-border px-3 py-2.5 text-xs leading-relaxed text-muted-foreground max-lg:text-[13px]">
				ATS Note: parsers expect standard headings. Rename a section only when a clearer title fits your
				background better.
			</div>

			<Dialog open={addOpen} onOpenChange={handleAddOpenChange}>
				<DialogContent>
					<form onSubmit={handleAddSubmit} className="space-y-4">
						<DialogHeader>
							<DialogTitle>Add Section</DialogTitle>
							<DialogDescription>
								Create a new section here, then fill in its items from the Content tab.
							</DialogDescription>
						</DialogHeader>
						<div className="space-y-3">
							<div className="space-y-1.5">
								<Label htmlFor={`${idPrefix}-new-title`}>Section Title</Label>
								<Input
									id={`${idPrefix}-new-title`}
									value={newTitle}
									placeholder="Projects"
									onChange={(event) => setNewTitle(event.target.value)}
								/>
							</div>
							<div className="space-y-1.5">
								<Label htmlFor={`${idPrefix}-new-kind`}>Section Type</Label>
								<Select value={newKind} onValueChange={(value) => setNewKind(value as CvSectionKind)}>
									<SelectTrigger id={`${idPrefix}-new-kind`} className="w-full">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="entries">Entry List</SelectItem>
										<SelectItem value="skills">Skill Rows</SelectItem>
									</SelectContent>
								</Select>
								<p className="text-xs leading-relaxed text-muted-foreground">{getKindDescription(newKind)}</p>
							</div>
						</div>
						<DialogFooter>
							<DialogClose asChild>
								<Button type="button" variant="outline">
									Cancel
								</Button>
							</DialogClose>
							<Button type="submit" disabled={!newTitle.trim()}>
								Add Section
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>

			<Dialog
				open={pendingDelete !== null}
				onOpenChange={(open) => {
					if (!open) {
						setPendingDelete(null);
					}
				}}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Delete “{pendingTitle}”?</DialogTitle>
						<DialogDescription>
							{pendingDelete
								? `This removes the section and its ${pendingCount} ${pendingNoun} from the CV. It can’t be undone.`
								: ''}
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<DialogClose asChild>
							<Button variant="outline">Cancel</Button>
						</DialogClose>
						<Button variant="destructive" onClick={confirmDelete}>
							Delete Section
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
