import { useEffect, useState } from 'react';

/**
 * Tracks whether a CSS media query currently matches.
 *
 * @param query - Media query such as "(min-width: 900px)".
 * @returns True after mount when the query matches, false during SSR.
 */
export function useMediaQuery(query: string): boolean {
	const [matches, setMatches] = useState(false);

	useEffect(() => {
		const media = window.matchMedia(query);
		const update = (): void => {
			setMatches(media.matches);
		};
		update();
		media.addEventListener('change', update);
		return () => {
			media.removeEventListener('change', update);
		};
	}, [query]);

	return matches;
}
