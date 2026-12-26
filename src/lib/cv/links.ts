import type { ContactLink, CvHeader, TextSegment } from '@/types/cv';

const INLINE_LINK_PATTERN = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/**
 * Normalizes a user-entered URL into a safe absolute link.
 *
 * @param value - Raw URL, handle, or domain.
 * @returns Normalized URL, or an empty string for empty or unsafe input.
 */
export function normalizeExternalUrl(value: string): string {
	const trimmed = value.trim();
	if (!trimmed) {
		return '';
	}
	if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) {
		return trimmed;
	}
	if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
		return '';
	}
	if (trimmed.startsWith('//')) {
		return `https:${trimmed}`;
	}
	return `https://${trimmed.replace(/^\/+/, '')}`;
}

/**
 * Checks whether a stored photo value is safe to use as an image source.
 *
 * @param value - Image URL or data URL.
 * @returns True for HTTP(S), root-relative, and raster data image sources.
 */
export function isSafeImageSource(value: string): boolean {
	const trimmed = value.trim();
	if (!trimmed) {
		return false;
	}
	return /^(https?:\/\/|\/(?!\/)|data:image\/(png|jpe?g|webp|gif);base64,)/i.test(trimmed);
}

/**
 * Builds the contact links shown under the candidate name.
 *
 * @param header - Header fields containing contact details.
 * @returns Contact links in email, LinkedIn, website order.
 */
export function getContactLinks(header: CvHeader): ContactLink[] {
	const links: ContactLink[] = [];
	const email = header.email.trim();
	if (email) {
		links.push({
			id: 'email',
			label: email,
			href: `mailto:${email.replace(/\s+/g, '')}`,
		});
	}
	const linkedin = header.linkedin.trim();
	const linkedinHref = normalizeExternalUrl(linkedin);
	if (linkedin && linkedinHref) {
		links.push({ id: 'linkedin', label: linkedin, href: linkedinHref });
	}
	const website = header.website.trim();
	const websiteHref = normalizeExternalUrl(website);
	if (website && websiteHref) {
		links.push({ id: 'website', label: website, href: websiteHref });
	}
	return links;
}

/**
 * Splits text into plain and linked segments using [label](url) syntax.
 *
 * @param text - Raw text, potentially containing inline links.
 * @returns Ordered text segments with normalized hrefs.
 */
export function parseInlineLinks(text: string): TextSegment[] {
	const segments: TextSegment[] = [];
	let cursor = 0;
	for (const match of text.matchAll(INLINE_LINK_PATTERN)) {
		const index = match.index ?? 0;
		if (index > cursor) {
			segments.push({ text: text.slice(cursor, index), href: null });
		}
		const label = match[1];
		const href = normalizeExternalUrl(match[2]);
		segments.push({ text: label, href: href || null });
		cursor = index + match[0].length;
	}
	if (cursor < text.length) {
		segments.push({ text: text.slice(cursor), href: null });
	}
	return segments.length > 0 ? segments : [{ text, href: null }];
}
