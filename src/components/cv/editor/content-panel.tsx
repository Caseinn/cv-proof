import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { PlusIcon } from '@phosphor-icons/react';
import type { CvConfig, CvData, CvDocumentActions, CvEntrySectionId, CvSectionId } from '@/types/cv';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CvEntryCard } from '@/components/cv/editor/entry-card';
import { CvHeaderEditor } from '@/components/cv/editor/header-editor';
import { CvPanelIntro } from '@/components/cv/editor/panel-intro';
import { CvSkillsEditor } from '@/components/cv/editor/skills-editor';
import { getEntryHeadingText } from '@/lib/cv/format';
import {
	getOrderedSections,
	getSectionDefinition,
	getSectionEntries,
	getSectionItemCountLabel,
	getSectionKind,
	getSectionSkillRows,
	getSectionTitle,
	isSectionHidden,
	toTitleCase,
} from '@/lib/cv/sections';

type PendingRemoval =
	| { kind: 'entry'; section: CvEntrySectionId; entryId: string; label: string }
	| { kind: 'skill'; section: CvSectionId; rowId: string; label: string };

/**
 * Props for the content customizer tab.
 */
export interface CvContentPanelProps {
	/** Current CV content. */
	data: CvData;
	/** Current structure and design settings. */
	config: CvConfig;
	/** Document mutation actions. */
	actions: CvDocumentActions;
}

/**
 * Content tab with accordions for the header and every section.
 *
 * @param props - Resume content and mutation actions.
 * @returns Content editing panel.
 */
export function CvContentPanel({ data, config, actions }: CvContentPanelProps): ReactElement {
	const [pendingRemoval, setPendingRemoval] = useState<PendingRemoval | null>(null);
	const ordered = useMemo(() => getOrderedSections(config), [config]);
	const allValues = useMemo(() => ['header', ...ordered], [ordered]);
	const [openValues, setOpenValues] = useState<string[]>(() => ['header', ...ordered]);
	const knownSectionsRef = useRef<string[]>(ordered);

	useEffect(() => {
		const previous = knownSectionsRef.current;
		knownSectionsRef.current = ordered;
		const added = ordered.filter((section) => !previous.includes(section));
		setOpenValues((current) => {
			const valid = current.filter((value) => value === 'header' || ordered.includes(value));
			const next = [...valid, ...added.filter((section) => !valid.includes(section))];
			if (next.length === current.length && next.every((value, index) => value === current[index])) {
				return current;
			}
			return next;
		});
	}, [ordered]);

	const allExpanded = allValues.every((value) => openValues.includes(value));

	const confirmRemoval = (): void => {
		if (!pendingRemoval) {
			return;
		}
		if (pendingRemoval.kind === 'entry') {
			actions.removeEntry(pendingRemoval.section, pendingRemoval.entryId);
		} else {
			actions.removeSkillRow(pendingRemoval.section, pendingRemoval.rowId);
		}
		setPendingRemoval(null);
	};

	return (
		<div className="space-y-5">
			<CvPanelIntro
				title="Content"
				description="Edit the wording in your header and sections. Manage whole sections in Sections."
			/>
			<div className="space-y-2.5">
				<div className="flex items-center justify-end gap-1.5">
					<Button
						variant="outline"
						size="xs"
						className="max-lg:h-9 max-lg:border-transparent max-lg:bg-transparent max-lg:px-3 max-lg:text-[13px] max-lg:font-medium max-lg:text-muted-foreground max-lg:hover:bg-muted"
						onClick={() => setOpenValues(allExpanded ? [] : allValues)}
					>
						{allExpanded ? 'Collapse All' : 'Expand All'}
					</Button>
				</div>
				<Accordion
					type="multiple"
					value={openValues}
					onValueChange={(values) => setOpenValues(values)}
					className="flex w-full flex-col gap-3"
				>
					<AccordionItem value="header" className="rounded-xl border border-border bg-card px-2">
						<AccordionTrigger className="mx-1 py-3 hover:no-underline">
							<span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5 pr-2">
								<span className="text-[13px] font-semibold break-words max-lg:text-sm">Header</span>
								<span className="font-mono text-[10px] font-normal tracking-[0.04em] text-muted-foreground">
									Photo · Contact · Summary
								</span>
							</span>
						</AccordionTrigger>
						<AccordionContent className="px-1 pb-3.5">
							<CvHeaderEditor header={data.header} onChange={actions.updateHeader} />
						</AccordionContent>
					</AccordionItem>
					{ordered.map((section) => {
						const hidden = isSectionHidden(config, section);
						const kind = getSectionKind(config, section);
						const entries = getSectionEntries(data, section);
						return (
							<AccordionItem
								key={section}
								value={section}
								className="rounded-xl border border-border bg-card px-2"
							>
								<AccordionTrigger className="mx-1 py-3 hover:no-underline">
									<span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5 pr-2">
										<span className="text-[13px] font-semibold break-words max-lg:text-sm">
											{getSectionTitle(data, section)}
										</span>
										<span className="font-mono text-[10px] font-normal tracking-[0.04em] text-muted-foreground">
											{hidden ? 'Hidden · ' : ''}
											{getSectionItemCountLabel(data, config, section)}
										</span>
									</span>
								</AccordionTrigger>
								<AccordionContent className="px-1 pb-3.5">
									{kind === 'skills' ? (
										<CvSkillsEditor
											rows={getSectionSkillRows(data, config, section)}
											onChange={(rowId, patch) => actions.updateSkillRow(section, rowId, patch)}
											onMove={(rowId, direction) => actions.moveSkillRow(section, rowId, direction)}
											onAdd={() => actions.addSkillRow(section)}
											onRequestRemove={(row) =>
												setPendingRemoval({
													kind: 'skill',
													section,
													rowId: row.id,
													label: row.label.trim() || 'This Skill Row',
												})
											}
										/>
									) : (
										<div className="space-y-2.5">
											{entries.map((entry, index) => (
												<CvEntryCard
													key={entry.id}
													section={section}
													entry={entry}
													index={index}
													count={entries.length}
													config={config}
													onChange={(patch) => actions.updateEntry(section, entry.id, patch)}
													onMove={(direction) => actions.moveEntry(section, entry.id, direction)}
													onRequestRemove={() =>
														setPendingRemoval({
															kind: 'entry',
															section,
															entryId: entry.id,
															label: getEntryHeadingText(section, entry) || 'This Entry',
														})
													}
												/>
											))}
											<Button
												variant="outline"
												size="sm"
												className="w-full border-dashed"
												onClick={() => actions.addEntry(section)}
											>
												<PlusIcon size={14} />
												Add {toTitleCase(getSectionDefinition(config, section).noun)}
											</Button>
										</div>
									)}
								</AccordionContent>
							</AccordionItem>
						);
					})}
				</Accordion>
			</div>
			{ordered.length === 0 ? (
				<p className="rounded-lg border border-dashed border-border px-3 py-2.5 text-xs leading-relaxed text-muted-foreground max-lg:text-[13px]">
					No Sections Yet. Add One in Sections.
				</p>
			) : null}
			<Dialog
				open={pendingRemoval !== null}
				onOpenChange={(open) => {
					if (!open) {
						setPendingRemoval(null);
					}
				}}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>
							{pendingRemoval?.kind === 'skill' ? 'Remove This Skill Row?' : 'Remove This Entry?'}
						</DialogTitle>
						<DialogDescription>
							{pendingRemoval
								? `“${pendingRemoval.label}” will be removed from the sheet. You can add it again, but its text will be gone.`
								: ''}
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<DialogClose asChild>
							<Button variant="outline">Keep It</Button>
						</DialogClose>
						<Button variant="destructive" onClick={confirmRemoval}>
							Remove
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
