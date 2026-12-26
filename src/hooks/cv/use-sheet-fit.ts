import { useCallback, useEffect, useState } from 'react';

/**
 * Callback ref and scale for fitting a fixed-width sheet into its available width.
 */
export interface UseSheetFitResult {
	/** Callback ref attached to the element that defines the available width. */
	containerRef(node: HTMLDivElement | null): void;
	/** Scale capped at 1 so the sheet never grows beyond its natural size. */
	scale: number;
}

/**
 * Measures the available width and scales a fixed-width sheet down to fit it.
 *
 * @param naturalWidth - Unscaled sheet width in CSS pixels.
 * @returns Container callback ref and fitted scale.
 */
export function useSheetFit(naturalWidth: number): UseSheetFitResult {
	const [container, setContainer] = useState<HTMLDivElement | null>(null);
	const [availableWidth, setAvailableWidth] = useState(0);
	const containerRef = useCallback((node: HTMLDivElement | null): void => {
		setContainer(node);
		if (node) {
			setAvailableWidth(node.getBoundingClientRect().width);
		}
	}, []);

	useEffect(() => {
		if (!container) {
			return;
		}
		const observer = new ResizeObserver((entries) => {
			const entry = entries[0];
			if (entry) {
				setAvailableWidth(entry.contentRect.width);
			}
		});
		observer.observe(container);
		return () => observer.disconnect();
	}, [container]);

	const scale = availableWidth > 0 ? Math.min(1, availableWidth / naturalWidth) : 1;

	return { containerRef, scale };
}
