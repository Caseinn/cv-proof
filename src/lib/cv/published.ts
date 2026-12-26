import type { CvDocument } from '@/types/cv';
import { parseCvDocument } from '@/lib/cv/storage';

/**
 * Public URL of the published CV snapshot.
 */
export const PUBLISHED_CV_URL = '/cv.json';

/**
 * Fallback message shown when the published CV snapshot cannot be loaded.
 */
export const PUBLISHED_CV_LOAD_ERROR = 'The published CV could not be loaded.';

/**
 * Fetches and validates the published CV snapshot served from the public site.
 *
 * @param signal - Optional abort signal used when the caller unmounts.
 * @returns Validated published CV document.
 */
export async function fetchPublishedDocument(signal?: AbortSignal): Promise<CvDocument> {
	const response = await fetch(PUBLISHED_CV_URL, { cache: 'no-store', signal });
	if (!response.ok) {
		throw new Error('The published CV file could not be loaded.');
	}
	const parsed = parseCvDocument(await response.text());
	if (!parsed) {
		throw new Error('The published CV file is not a valid CV document.');
	}
	return parsed;
}
