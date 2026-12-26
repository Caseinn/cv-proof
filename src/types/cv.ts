/**
 * Identifiers for the built-in CV sections.
 */
export type BuiltInSectionId = 'education' | 'experience' | 'organizations' | 'certifications' | 'skills';

/**
 * Identifier for a built-in or custom CV section.
 */
export type CvSectionId = string;

/**
 * Identifier for sections that store editable rows.
 */
export type CvEntrySectionId = CvSectionId;

/**
 * Layout used by a section of the CV.
 */
export type CvSectionKind = 'entries' | 'skills';

/**
 * Definition of a user-created section.
 */
export interface CvCustomSection {
	/** Stable custom section identifier. */
	id: string;
	/** Layout used to edit and render entries. */
	kind: CvSectionKind;
}

/**
 * Direction used when reordering sections, entries, or skill rows.
 */
export type MoveDirection = 'up' | 'down';

/**
 * Keys for the fonts offered to the CV sheet.
 */
export type FontKey = 'heros' | 'arial' | 'calibri' | 'georgia' | 'times' | 'cambria';

/**
 * Editable text fields available on a CV entry.
 */
export type CvEntryTextField = 'organization' | 'location' | 'period' | 'role' | 'gpa' | 'intro' | 'url';

/**
 * Describes one editable field inside an entry editor.
 */
export interface EntryFieldConfig {
	/** Entry property edited by this field. */
	field: CvEntryTextField;
	/** Label shown above the control. */
	label: string;
	/** Example value used as the input placeholder. */
	placeholder: string;
	/** Control used to edit the field. */
	kind: 'input' | 'textarea' | 'dates';
	/** Whether the field spans both columns of the editor grid. */
	wide?: boolean;
}

/**
 * Static metadata that describes a CV section.
 */
export interface SectionDefinition {
	/** Stable section identifier. */
	id: CvSectionId;
	/** Title used when the document starts from the template. */
	defaultTitle: string;
	/** Noun used in add buttons such as "Add experience". */
	noun: string;
	/** Whether the section contains dated entries. */
	hasEntries: boolean;
	/** Whether entries in this section can carry bullet points. */
	bullets: boolean;
	/** Layout used by the section. */
	kind: CvSectionKind;
}

/**
 * Selectable font with its display label and CSS font stack.
 */
export interface FontOption {
	/** Config key for the font. */
	key: FontKey;
	/** Human-readable name shown in the font picker. */
	label: string;
	/** CSS font-family stack applied to the sheet. */
	stack: string;
}

/**
 * Resolved header contact link ready to render.
 */
export interface ContactLink {
	/** Which header field produced the link. */
	id: 'email' | 'linkedin' | 'website';
	/** Text displayed on the resume. */
	label: string;
	/** Safe URL used by the anchor. */
	href: string;
}

/**
 * Piece of inline text, optionally wrapped in a link.
 */
export interface TextSegment {
	/** Visible text content. */
	text: string;
	/** Normalized URL, or null for plain text. */
	href: string | null;
}

/**
 * Personal details and summary shown at the top of the resume.
 */
export interface CvHeader {
	/** Full name. */
	name: string;
	/** Contact email address. */
	email: string;
	/** LinkedIn handle or URL. */
	linkedin: string;
	/** Personal website or portfolio URL. */
	website: string;
	/** Short professional summary. Supports inline links. */
	summary: string;
	/** Image URL or data URL. Empty string hides the image. */
	photo: string;
}

/**
 * One dated item in education, experience, organizations, or certifications.
 */
export interface CvEntry {
	/** Stable identifier used for editing operations. */
	id: string;
	/** School, company, organization, or certification title. */
	organization: string;
	/** City and country, when applicable. */
	location: string;
	/** Rendered date range or issue date text. */
	period: string;
	/** Structured start date in `YYYY-MM` form, or empty for custom dates. */
	startDate: string;
	/** Structured end date in `YYYY-MM` form, or empty for ongoing/custom dates. */
	endDate: string;
	/** Whether the entry is ongoing and should show Present. */
	isPresent: boolean;
	/** Degree, job title, role, or certification issuer. */
	role: string;
	/** Grade point average, used by education entries. */
	gpa: string;
	/** Context line shown above the bullets. */
	intro: string;
	/** Bullet points. Supports inline links. */
	bullets: string[];
	/** Optional verification link, used by certifications. */
	url: string;
}

/**
 * One row in the skills section.
 */
export interface SkillRow {
	/** Stable identifier used for editing operations. */
	id: string;
	/** Row label, such as "Hard Skills". */
	label: string;
	/** Row content, usually a comma-separated list. */
	value: string;
}

/**
 * Editable content of the resume.
 */
export interface CvData {
	/** Name, contact line, photo, and summary. */
	header: CvHeader;
	/** Entries grouped by section identifier. */
	entries: Record<string, CvEntry[]>;
	/** Label and value rows for the built-in skills section. */
	skills: SkillRow[];
	/** Rows for custom skill-row sections. */
	customSkills: Record<string, SkillRow[]>;
	/** Section titles, keyed by section identifier. */
	sectionTitles: Record<string, string>;
}

/**
 * Visual and structural settings applied to the resume sheet.
 */
export interface CvConfig {
	/** Font family key. */
	fontKey: FontKey;
	/** Base font size in points. */
	fontSize: number;
	/** Unitless line height. */
	lineHeight: number;
	/** Hex color for links. */
	linkColor: string;
	/** Left and right page margin in inches. */
	marginX: number;
	/** Top and bottom page margin in inches. */
	marginY: number;
	/** Whether the header shows the photo column. */
	showPhoto: boolean;
	/** Whether section titles are rendered in uppercase. */
	uppercaseHeadings: boolean;
	/** Whether paragraphs and bullets are justified. */
	justifyText: boolean;
	/** User-created sections that extend the built-in set. */
	customSections: CvCustomSection[];
	/** Display order of the sections. */
	sectionOrder: CvSectionId[];
	/** Sections hidden from the preview and print output. */
	hiddenSections: CvSectionId[];
}

/**
 * Complete persisted document, including content and design settings.
 */
export interface CvDocument {
	/** Schema version used for future migrations. */
	version: 1;
	/** Editable content. */
	data: CvData;
	/** Visual and structural settings. */
	config: CvConfig;
}

/**
 * State-changing operations exposed by the document store hook.
 */
export interface CvDocumentActions {
	/**
	 * Merges fields into the header.
	 *
	 * @param patch - Header fields to replace.
	 */
	updateHeader(patch: Partial<CvHeader>): void;
	/**
	 * Merges fields into the design configuration.
	 *
	 * @param patch - Config fields to replace.
	 */
	updateConfig(patch: Partial<CvConfig>): void;
	/**
	 * Restores design settings while keeping section structure and content.
	 */
	resetDesign(): void;
	/**
	 * Sets the visible title of a section.
	 *
	 * @param section - Section identifier.
	 * @param title - New title.
	 */
	updateSectionTitle(section: CvSectionId, title: string): void;
	/**
	 * Merges fields into one entry.
	 *
	 * @param section - Owning section.
	 * @param entryId - Entry identifier.
	 * @param patch - Entry fields to replace.
	 */
	updateEntry(section: CvEntrySectionId, entryId: string, patch: Partial<CvEntry>): void;
	/**
	 * Appends a blank entry to a section.
	 *
	 * @param section - Section that receives the entry.
	 */
	addEntry(section: CvEntrySectionId): void;
	/**
	 * Removes one entry from a section.
	 *
	 * @param section - Owning section.
	 * @param entryId - Entry identifier.
	 */
	removeEntry(section: CvEntrySectionId, entryId: string): void;
	/**
	 * Moves an entry one position within its section.
	 *
	 * @param section - Owning section.
	 * @param entryId - Entry identifier.
	 * @param direction - Direction to move.
	 */
	moveEntry(section: CvEntrySectionId, entryId: string, direction: MoveDirection): void;
	/**
	 * Merges fields into one skill row.
	 *
	 * @param section - Owning skill-row section.
	 * @param rowId - Skill row identifier.
	 * @param patch - Skill row fields to replace.
	 */
	updateSkillRow(section: CvSectionId, rowId: string, patch: Partial<SkillRow>): void;
	/**
	 * Appends a blank skill row to a section.
	 *
	 * @param section - Owning skill-row section.
	 */
	addSkillRow(section: CvSectionId): void;
	/**
	 * Removes one skill row from a section.
	 *
	 * @param section - Owning skill-row section.
	 * @param rowId - Skill row identifier.
	 */
	removeSkillRow(section: CvSectionId, rowId: string): void;
	/**
	 * Moves a skill row one position within its section.
	 *
	 * @param section - Owning skill-row section.
	 * @param rowId - Skill row identifier.
	 * @param direction - Direction to move.
	 */
	moveSkillRow(section: CvSectionId, rowId: string, direction: MoveDirection): void;
	/**
	 * Adds a custom section to the CV.
	 *
	 * @param title - Title shown above the new section.
	 * @param kind - Layout for the new section.
	 */
	addSection(title: string, kind: CvSectionKind): void;
	/**
	 * Permanently removes a section and everything inside it.
	 *
	 * @param section - Section identifier.
	 */
	removeSection(section: CvSectionId): void;
	/**
	 * Moves a section one position in the display order.
	 *
	 * @param section - Section identifier.
	 * @param direction - Direction to move.
	 */
	moveSection(section: CvSectionId, direction: MoveDirection): void;
	/**
	 * Toggles whether a section is visible.
	 *
	 * @param section - Section identifier.
	 */
	toggleSection(section: CvSectionId): void;
	/**
	 * Replaces the whole document, used by JSON import.
	 *
	 * @param document - Validated document to load.
	 */
	replaceDocument(document: CvDocument): void;
}

/**
 * Month and year split from a stored date value.
 */
export interface StoredDateParts {
	/** Two-digit month, or an empty string when missing. */
	month: string;
	/** Four-digit year, or an empty string when missing. */
	year: string;
}

/**
 * Structured date fields parsed from a legacy period string.
 */
export interface ParsedPeriod {
	/** Stored start date in `YYYY-MM` form, or empty. */
	startDate: string;
	/** Stored end date in `YYYY-MM` form, or empty. */
	endDate: string;
	/** Whether the range is ongoing. */
	isPresent: boolean;
}

/**
 * Role of a top-level block in the paginated resume flow.
 */
export type CvFlowUnitKind = 'header' | 'section-start' | 'entry';

/**
 * One atomic block that can be placed on a page without splitting.
 */
export interface CvFlowUnit {
	/** Stable identifier unique within the document flow. */
	key: string;
	/** Block role. */
	kind: CvFlowUnitKind;
	/** Section that owns the block, or null for the header. */
	section: CvSectionId | null;
	/** Entry rendered first in a section block, or the carried entry. */
	entryId: string | null;
	/** Spacing above the block in em when it follows another block on a page. */
	gapEm: number;
}

/**
 * One printed page containing an ordered list of flow units.
 */
export interface CvFlowPage {
	/** Zero-based page position. */
	index: number;
	/** Flow unit keys placed on the page. */
	unitKeys: string[];
}

/**
 * Props for the printable resume sheet.
 */
export interface CvSheetProps {
	/** Resume content. */
	data: CvData;
	/** Design and structure settings. */
	config: CvConfig;
	/** Surface that owns the sheet. */
	surface?: 'editor' | 'public';
}

/**
 * Active workspace pane shown in the compact editor layout.
 */
export type CvEditorPane = 'preview' | 'customizer';

/**
 * Tabs available in the customizer sidebar.
 */
export type CvCustomizerTab = 'content' | 'sections' | 'design' | 'data';

/**
 * Document store state and actions returned by the editor document hook.
 */
export interface UseCvDocumentResult extends CvDocumentActions {
	/** Current document state. */
	document: CvDocument;
	/** Whether the draft loaded from local storage. */
	hydrated: boolean;
	/** Whether the latest draft save attempt failed. */
	storageError: boolean;
}
