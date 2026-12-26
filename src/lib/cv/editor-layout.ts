/**
 * Local storage key for the editor/preview split position.
 */
export const EDITOR_SPLIT_STORAGE_KEY = 'online-cv:editor-split:v1';

/**
 * Default editor width as a percentage of the desktop workspace.
 */
export const DEFAULT_EDITOR_SPLIT_PERCENT = 38;

/**
 * Smallest allowed editor width percentage.
 */
export const MIN_EDITOR_SPLIT_PERCENT = 32;

/**
 * Largest allowed editor width percentage.
 */
export const MAX_EDITOR_SPLIT_PERCENT = 72;

/**
 * Keyboard step used to resize the editor percentage.
 */
export const EDITOR_SPLIT_STEP = 2;

/**
 * Width of the draggable divider track in CSS pixels.
 */
export const EDITOR_SPLITTER_WIDTH_PX = 10;

/**
 * Constrains an editor width percentage to the supported range.
 *
 * @param value - Requested editor width percentage.
 * @returns Clamped percentage.
 */
export function clampEditorSplitPercent(value: number): number {
	return Math.min(MAX_EDITOR_SPLIT_PERCENT, Math.max(MIN_EDITOR_SPLIT_PERCENT, Math.round(value)));
}

/**
 * Reads the saved editor width percentage from local storage.
 *
 * @returns Stored percentage, or null when missing or invalid.
 */
export function readEditorSplitPercent(): number | null {
	if (typeof window === 'undefined') {
		return null;
	}
	try {
		const raw = window.localStorage.getItem(EDITOR_SPLIT_STORAGE_KEY);
		if (raw === null) {
			return null;
		}
		const value = Number(raw);
		return Number.isFinite(value) ? clampEditorSplitPercent(value) : null;
	} catch {
		return null;
	}
}

/**
 * Saves the editor width percentage in local storage.
 *
 * @param percent - Editor width percentage to persist.
 */
export function writeEditorSplitPercent(percent: number): void {
	if (typeof window === 'undefined') {
		return;
	}
	try {
		window.localStorage.setItem(EDITOR_SPLIT_STORAGE_KEY, String(clampEditorSplitPercent(percent)));
	} catch {
		return;
	}
}
