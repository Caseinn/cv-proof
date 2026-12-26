import { useEffect, useState } from 'react';
import type {
	CvConfig,
	CvDocument,
	CvEntry,
	CvEntrySectionId,
	CvHeader,
	CvSectionId,
	CvSectionKind,
	MoveDirection,
	SkillRow,
	UseCvDocumentResult,
} from '@/types/cv';
import { createBlankDocument } from '@/lib/cv/defaults';
import * as documentOps from '@/lib/cv/document';
import { readDraftDocument, writeDraftDocument } from '@/lib/cv/storage';

/**
 * Manages the local editor draft with local-storage persistence and editing actions.
 *
 * @returns Current draft, persistence status, and mutation actions.
 */
export function useCvDocument(): UseCvDocumentResult {
	const [document, setDocument] = useState<CvDocument>(() => createBlankDocument());
	const [hydrated, setHydrated] = useState(false);
	const [storageError, setStorageError] = useState(false);

	useEffect(() => {
		const stored = readDraftDocument();
		if (stored) {
			setDocument(stored);
		}
		setHydrated(true);
	}, []);

	useEffect(() => {
		if (!hydrated) {
			return;
		}
		setStorageError(!writeDraftDocument(document));
	}, [document, hydrated]);

	const updateHeader = (patch: Partial<CvHeader>): void => {
		setDocument((current) => documentOps.updateHeader(current, patch));
	};

	const updateConfig = (patch: Partial<CvConfig>): void => {
		setDocument((current) => documentOps.updateConfig(current, patch));
	};

	const resetDesign = (): void => {
		setDocument((current) => documentOps.resetDesign(current));
	};

	const updateSectionTitle = (section: CvSectionId, title: string): void => {
		setDocument((current) => documentOps.updateSectionTitle(current, section, title));
	};

	const updateEntry = (section: CvEntrySectionId, entryId: string, patch: Partial<CvEntry>): void => {
		setDocument((current) => documentOps.updateEntry(current, section, entryId, patch));
	};

	const addEntry = (section: CvEntrySectionId): void => {
		setDocument((current) => documentOps.addEntry(current, section));
	};

	const removeEntry = (section: CvEntrySectionId, entryId: string): void => {
		setDocument((current) => documentOps.removeEntry(current, section, entryId));
	};

	const moveEntry = (section: CvEntrySectionId, entryId: string, direction: MoveDirection): void => {
		setDocument((current) => documentOps.moveEntry(current, section, entryId, direction));
	};

	const updateSkillRow = (section: CvSectionId, rowId: string, patch: Partial<SkillRow>): void => {
		setDocument((current) => documentOps.updateSkillRow(current, section, rowId, patch));
	};

	const addSkillRow = (section: CvSectionId): void => {
		setDocument((current) => documentOps.addSkillRow(current, section));
	};

	const removeSkillRow = (section: CvSectionId, rowId: string): void => {
		setDocument((current) => documentOps.removeSkillRow(current, section, rowId));
	};

	const moveSkillRow = (section: CvSectionId, rowId: string, direction: MoveDirection): void => {
		setDocument((current) => documentOps.moveSkillRow(current, section, rowId, direction));
	};

	const addSection = (title: string, kind: CvSectionKind): void => {
		setDocument((current) => documentOps.addSection(current, title, kind));
	};

	const removeSection = (section: CvSectionId): void => {
		setDocument((current) => documentOps.removeSection(current, section));
	};

	const moveSection = (section: CvSectionId, direction: MoveDirection): void => {
		setDocument((current) => documentOps.moveSection(current, section, direction));
	};

	const toggleSection = (section: CvSectionId): void => {
		setDocument((current) => documentOps.toggleSection(current, section));
	};

	const replaceDocument = (next: CvDocument): void => {
		setDocument(next);
	};

	return {
		document,
		hydrated,
		storageError,
		updateHeader,
		updateConfig,
		resetDesign,
		updateSectionTitle,
		updateEntry,
		addEntry,
		removeEntry,
		moveEntry,
		updateSkillRow,
		addSkillRow,
		removeSkillRow,
		moveSkillRow,
		addSection,
		removeSection,
		moveSection,
		toggleSection,
		replaceDocument,
	};
}
