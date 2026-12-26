import {
	useEffect,
	useRef,
	useState,
	type KeyboardEvent as ReactKeyboardEvent,
	type PointerEvent as ReactPointerEvent,
	type RefObject,
} from 'react';
import {
	DEFAULT_EDITOR_SPLIT_PERCENT,
	EDITOR_SPLITTER_WIDTH_PX,
	EDITOR_SPLIT_STEP,
	MAX_EDITOR_SPLIT_PERCENT,
	MIN_EDITOR_SPLIT_PERCENT,
	clampEditorSplitPercent,
	readEditorSplitPercent,
	writeEditorSplitPercent,
} from '@/lib/cv/editor-layout';

/**
 * State and handlers for the draggable editor/preview split.
 */
export interface UseEditorSplitResult {
	/** Ref attached to the desktop workspace container. */
	mainRef: RefObject<HTMLDivElement | null>;
	/** Current editor width percentage. */
	editorPercent: number;
	/** Whether a pointer drag is active. */
	isResizing: boolean;
	/** Starts a pointer drag on the splitter. */
	handlePointerDown(event: ReactPointerEvent<HTMLDivElement>): void;
	/** Handles keyboard resizing on the splitter. */
	handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void;
	/** Resets the split to its default width. */
	handleDoubleClick(): void;
}

/**
 * Manages a persisted, draggable editor width for the desktop workspace.
 *
 * @returns Split state, container ref, and divider handlers.
 */
export function useEditorSplit(): UseEditorSplitResult {
	const mainRef = useRef<HTMLDivElement | null>(null);
	const [editorPercent, setEditorPercent] = useState(DEFAULT_EDITOR_SPLIT_PERCENT);
	const [isResizing, setIsResizing] = useState(false);
	const draggingRef = useRef(false);
	const latestRef = useRef(DEFAULT_EDITOR_SPLIT_PERCENT);

	useEffect(() => {
		const stored = readEditorSplitPercent();
		if (stored !== null) {
			latestRef.current = stored;
			setEditorPercent(stored);
		}
	}, []);

	useEffect(() => {
		const handleMove = (event: PointerEvent): void => {
			if (!draggingRef.current) {
				return;
			}
			const container = mainRef.current;
			if (!container) {
				return;
			}
			const rect = container.getBoundingClientRect();
			if (rect.width <= 0) {
				return;
			}
			const editorPx = rect.right - event.clientX - EDITOR_SPLITTER_WIDTH_PX / 2;
			const next = clampEditorSplitPercent((editorPx / rect.width) * 100);
			latestRef.current = next;
			setEditorPercent(next);
		};

		const handleEnd = (): void => {
			if (!draggingRef.current) {
				return;
			}
			draggingRef.current = false;
			setIsResizing(false);
			writeEditorSplitPercent(latestRef.current);
		};

		window.addEventListener('pointermove', handleMove);
		window.addEventListener('pointerup', handleEnd);
		window.addEventListener('pointercancel', handleEnd);
		window.addEventListener('blur', handleEnd);
		return () => {
			window.removeEventListener('pointermove', handleMove);
			window.removeEventListener('pointerup', handleEnd);
			window.removeEventListener('pointercancel', handleEnd);
			window.removeEventListener('blur', handleEnd);
		};
	}, []);

	const applyPercent = (value: number): void => {
		const next = clampEditorSplitPercent(value);
		latestRef.current = next;
		setEditorPercent(next);
		writeEditorSplitPercent(next);
	};

	const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>): void => {
		if (event.pointerType === 'mouse' && event.button !== 0) {
			return;
		}
		event.preventDefault();
		event.currentTarget.focus();
		draggingRef.current = true;
		setIsResizing(true);
	};

	const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
		let next: number;
		switch (event.key) {
			case 'ArrowLeft':
				next = latestRef.current + EDITOR_SPLIT_STEP;
				break;
			case 'ArrowRight':
				next = latestRef.current - EDITOR_SPLIT_STEP;
				break;
			case 'Home':
				next = MIN_EDITOR_SPLIT_PERCENT;
				break;
			case 'End':
				next = MAX_EDITOR_SPLIT_PERCENT;
				break;
			case 'Enter':
				next = DEFAULT_EDITOR_SPLIT_PERCENT;
				break;
			default:
				return;
		}
		event.preventDefault();
		applyPercent(next);
	};

	const handleDoubleClick = (): void => {
		applyPercent(DEFAULT_EDITOR_SPLIT_PERCENT);
	};

	return {
		mainRef,
		editorPercent,
		isResizing,
		handlePointerDown,
		handleKeyDown,
		handleDoubleClick,
	};
}
