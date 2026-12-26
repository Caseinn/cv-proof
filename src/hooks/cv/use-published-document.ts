import { useEffect, useState } from 'react';
import type { CvDocument } from '@/types/cv';
import { createDefaultDocument } from '@/lib/cv/defaults';
import { PUBLISHED_CV_LOAD_ERROR, fetchPublishedDocument } from '@/lib/cv/published';

/**
 * Load state for the published CV snapshot.
 */
export type PublishedCvStatus = 'loading' | 'ready' | 'error';

/**
 * Published CV state, error message, and retry action returned by the hook.
 */
export interface UsePublishedDocumentResult {
	/** Published document, or the bundled fallback when unavailable. */
	document: CvDocument;
	/** Current fetch state. */
	status: PublishedCvStatus;
	/** Error message from the latest failed fetch. */
	error: string | null;
	/** Retries fetching the published snapshot. */
	retry(): void;
}

/**
 * Loads the published CV document for the public route with fallback and retry.
 *
 * @returns Published CV state, error message, and retry action.
 */
export function usePublishedDocument(): UsePublishedDocumentResult {
	const [attempt, setAttempt] = useState(0);
	const [state, setState] = useState<{
		document: CvDocument;
		status: PublishedCvStatus;
		error: string | null;
	}>({
		document: createDefaultDocument(),
		status: 'loading',
		error: null,
	});

	useEffect(() => {
		const controller = new AbortController();
		let cancelled = false;
		setState((current) =>
			current.status === 'loading' && current.error === null
				? current
				: { ...current, status: 'loading', error: null },
		);
		fetchPublishedDocument(controller.signal)
			.then((published) => {
				if (!cancelled) {
					setState({ document: published, status: 'ready', error: null });
				}
			})
			.catch((error: unknown) => {
				if (!cancelled) {
					setState((current) => ({
						...current,
						status: 'error',
						error: error instanceof Error ? error.message : PUBLISHED_CV_LOAD_ERROR,
					}));
				}
			});
		return () => {
			cancelled = true;
			controller.abort();
		};
	}, [attempt]);

	const retry = (): void => {
		setAttempt((current) => current + 1);
	};

	return { ...state, retry };
}
