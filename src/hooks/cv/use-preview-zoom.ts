import { useCallback, useEffect, useState } from 'react';

const MIN_SCALE = 0.2;
const MAX_SCALE = 1.6;
const ZOOM_STEP = 0.1;

/**
 * Zoom state and controls for the sheet preview.
 */
export interface UsePreviewZoomResult {
	/** Callback ref attached to the padded preview canvas. */
	containerRef(node: HTMLDivElement | null): void;
	/** Current preview scale. */
	scale: number;
	/** Scale rounded to a whole percentage. */
	percentage: number;
	/** Whether the scale follows the available width. */
	isFit: boolean;
	/** Zooms in by one step. */
	zoomIn(): void;
	/** Zooms out by one step. */
	zoomOut(): void;
	/** Returns to fit-to-width mode. */
	fit(): void;
}

function clampManualScale(value: number): number {
	return Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(value * 100) / 100));
}

function measureCanvasWidth(node: HTMLDivElement): number {
	const styles = window.getComputedStyle(node);
	const paddingX = Number.parseFloat(styles.paddingLeft) + Number.parseFloat(styles.paddingRight);
	return Math.max(0, node.clientWidth - paddingX);
}

/**
 * Fits the sheet into its canvas and provides manual zoom controls.
 *
 * @param naturalWidth - Unscaled sheet width in CSS pixels.
 * @returns Container callback ref, current scale, and zoom actions.
 */
export function usePreviewZoom(naturalWidth: number): UsePreviewZoomResult {
	const [container, setContainer] = useState<HTMLDivElement | null>(null);
	const [availableWidth, setAvailableWidth] = useState(0);
	const [manualScale, setManualScale] = useState<number | null>(null);
	const containerRef = useCallback((node: HTMLDivElement | null): void => {
		setContainer(node);
		if (node) {
			const width = measureCanvasWidth(node);
			if (width > 0) {
				setAvailableWidth(width);
			}
		}
	}, []);

	useEffect(() => {
		if (!container) {
			return;
		}
		const observer = new ResizeObserver((entries) => {
			const entry = entries[0];
			if (entry && entry.contentRect.width > 0) {
				setAvailableWidth(entry.contentRect.width);
			}
		});
		observer.observe(container);
		return () => observer.disconnect();
	}, [container]);

	const fitScale = availableWidth > 0 ? Math.min(1, availableWidth / naturalWidth) : 1;
	const scale = manualScale ?? fitScale;

	const zoomBy = (delta: number): void => {
		setManualScale((current) => clampManualScale((current ?? fitScale) + delta));
	};

	return {
		containerRef,
		scale,
		percentage: Math.round(scale * 100),
		isFit: manualScale === null,
		zoomIn: () => zoomBy(ZOOM_STEP),
		zoomOut: () => zoomBy(-ZOOM_STEP),
		fit: () => setManualScale(null),
	};
}
