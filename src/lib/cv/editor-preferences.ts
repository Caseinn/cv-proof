/**
 * Local storage key storing whether the desktop recommendation dialog was dismissed.
 */
export const DESKTOP_NOTICE_STORAGE_KEY = 'online-cv:desktop-notice:v1';

/**
 * Local storage key storing whether the editor onboarding tour was completed.
 */
export const EDITOR_TOUR_STORAGE_KEY = 'online-cv:editor-tour:v1';

function readStoredFlag(key: string): boolean {
	if (typeof window === 'undefined') {
		return false;
	}
	try {
		return window.localStorage.getItem(key) === '1';
	} catch {
		return false;
	}
}

function writeStoredFlag(key: string): void {
	if (typeof window === 'undefined') {
		return;
	}
	try {
		window.localStorage.setItem(key, '1');
	} catch {
		return;
	}
}

/**
 * Reads whether the desktop recommendation dialog was dismissed in this browser.
 *
 * @returns True when the dialog should stay hidden.
 */
export function readDesktopNoticeDismissed(): boolean {
	return readStoredFlag(DESKTOP_NOTICE_STORAGE_KEY);
}

/**
 * Persists dismissal of the desktop recommendation dialog.
 */
export function writeDesktopNoticeDismissed(): void {
	writeStoredFlag(DESKTOP_NOTICE_STORAGE_KEY);
}

/**
 * Reads whether the editor onboarding tour was completed or skipped.
 *
 * @returns True when the tour should stay hidden.
 */
export function readEditorTourCompleted(): boolean {
	return readStoredFlag(EDITOR_TOUR_STORAGE_KEY);
}

/**
 * Persists completion or dismissal of the editor onboarding tour.
 */
export function writeEditorTourCompleted(): void {
	writeStoredFlag(EDITOR_TOUR_STORAGE_KEY);
}
