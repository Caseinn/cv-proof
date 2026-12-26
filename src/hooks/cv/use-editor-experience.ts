import { useEffect, useState } from 'react';
import { useMediaQuery } from '@/hooks/use-media-query';
import {
	readDesktopNoticeDismissed,
	readEditorTourCompleted,
	writeDesktopNoticeDismissed,
	writeEditorTourCompleted,
} from '@/lib/cv/editor-preferences';

/**
 * Visibility state and persistence actions for editor recommendation and tour dialogs.
 */
export interface UseEditorExperienceResult {
	/** Whether the desktop recommendation dialog should open. */
	noticeOpen: boolean;
	/** Whether the onboarding tour should open. */
	tourOpen: boolean;
	/** Closes and remembers dismissal of the desktop recommendation dialog. */
	dismissNotice(): void;
	/** Closes and remembers completion or dismissal of the onboarding tour. */
	completeTour(): void;
}

/**
 * Coordinates first-run editor dialogs after draft hydration and viewport detection.
 *
 * @param hydrated - Whether the editor draft finished restoring.
 * @returns Dialog visibility flags and completion actions.
 */
export function useEditorExperience(hydrated: boolean): UseEditorExperienceResult {
	const isCompact = useMediaQuery('(max-width: 1023px)');
	const [ready, setReady] = useState(false);
	const [noticeDismissed, setNoticeDismissed] = useState(false);
	const [tourCompleted, setTourCompleted] = useState(false);

	useEffect(() => {
		setNoticeDismissed(readDesktopNoticeDismissed());
		setTourCompleted(readEditorTourCompleted());
		setReady(true);
	}, []);

	const noticeOpen = hydrated && ready && isCompact && !noticeDismissed;
	const tourOpen = hydrated && ready && !tourCompleted && !noticeOpen;

	const dismissNotice = (): void => {
		setNoticeDismissed(true);
		writeDesktopNoticeDismissed();
	};

	const completeTour = (): void => {
		setTourCompleted(true);
		writeEditorTourCompleted();
	};

	return { noticeOpen, tourOpen, dismissNotice, completeTour };
}
