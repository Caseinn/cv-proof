import {
	aboutDescription,
	aboutTitle,
	defaultSiteUrl,
	editorDescription,
	editorFeatureList,
	editorTitle,
	ogImageAlt,
	ogImageHeight,
	ogImagePath,
	ogImageWidth,
	siteAuthor,
	siteAuthorSite,
	siteAuthorUrl,
	siteDescription,
	siteHandle,
	siteLanguage,
	siteInstagramUrl,
	siteLinkedinUrl,
	siteName,
	siteTitle,
} from './branding';
import type { SeoData } from '@/types/seo';

/**
 * Resolves the absolute site origin from Astro config, falling back to the production default.
 *
 * @param site - Site URL configured through Astro, if any.
 * @returns Site origin with no trailing slash.
 */
export function resolveSiteOrigin(site: URL | undefined): string {
	return (site ?? new URL(defaultSiteUrl)).origin;
}

/**
 * Builds an absolute URL for a root-relative path on the site.
 *
 * @param origin - Absolute site origin.
 * @param pathname - Root-relative path on the site.
 * @returns Absolute URL without query string or hash.
 */
export function buildAbsoluteUrl(origin: string, pathname: string): string {
	const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
	return new URL(normalizedPath, origin).href;
}

function serializeJsonLd(value: unknown): string {
	return JSON.stringify(value).replace(/</g, '\\u003c');
}

function createAuthorJsonLd(): Record<string, unknown> {
	return {
		'@type': 'Person',
		name: siteAuthor,
		alternateName: siteHandle,
		url: siteAuthorSite,
		sameAs: [siteAuthorUrl, siteAuthorSite, siteInstagramUrl, siteLinkedinUrl],
	};
}

function buildSeoData(
	site: URL | undefined,
	pathname: string,
	title: string,
	description: string,
	jsonLdValue: unknown,
	robots?: string,
): SeoData {
	const origin = resolveSiteOrigin(site);
	const canonicalUrl = buildAbsoluteUrl(origin, pathname);
	const imageUrl = buildAbsoluteUrl(origin, ogImagePath);

	return {
		title,
		description,
		siteName,
		canonicalUrl,
		imageUrl,
		imageWidth: ogImageWidth,
		imageHeight: ogImageHeight,
		imageAlt: ogImageAlt,
		jsonLd: serializeJsonLd(jsonLdValue),
		author: siteAuthor,
		robots,
	};
}

/**
 * Creates head metadata for the published CV home page.
 *
 * @param site - Site URL configured through Astro, if any.
 * @param pathname - Root-relative path used for the canonical URL.
 * @returns SEO values consumed by the head component.
 */
export function createResumeSeoData(site: URL | undefined, pathname = '/'): SeoData {
	const origin = resolveSiteOrigin(site);
	const canonicalUrl = buildAbsoluteUrl(origin, pathname);
	const author = createAuthorJsonLd();
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'ProfilePage',
		name: siteTitle,
		url: canonicalUrl,
		description: siteDescription,
		inLanguage: siteLanguage,
		isAccessibleForFree: true,
		mainEntity: author,
		author,
	};

	return buildSeoData(site, pathname, siteTitle, siteDescription, jsonLd);
}

/**
 * Creates head metadata for the browser-based CV editor.
 *
 * @param site - Site URL configured through Astro, if any.
 * @param pathname - Root-relative path used for the canonical URL.
 * @returns SEO values consumed by the head component.
 */
export function createEditorSeoData(site: URL | undefined, pathname = '/editor'): SeoData {
	const origin = resolveSiteOrigin(site);
	const canonicalUrl = buildAbsoluteUrl(origin, pathname);
	const author = createAuthorJsonLd();
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebApplication',
		name: editorTitle,
		url: canonicalUrl,
		description: editorDescription,
		applicationCategory: 'DesignApplication',
		operatingSystem: 'Web',
		browserRequirements: 'Requires JavaScript',
		featureList: editorFeatureList,
		inLanguage: siteLanguage,
		isAccessibleForFree: true,
		author,
		creator: author,
		publisher: author,
		offers: {
			'@type': 'Offer',
			price: '0',
			priceCurrency: 'USD',
		},
	};

	return buildSeoData(site, pathname, editorTitle, editorDescription, jsonLd);
}

/**
 * Creates head metadata for the About page.
 *
 * @param site - Site URL configured through Astro, if any.
 * @param pathname - Root-relative path used for the canonical URL.
 * @returns SEO values consumed by the head component.
 */
export function createAboutSeoData(site: URL | undefined, pathname = '/about'): SeoData {
	const origin = resolveSiteOrigin(site);
	const canonicalUrl = buildAbsoluteUrl(origin, pathname);
	const author = createAuthorJsonLd();
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'AboutPage',
		name: aboutTitle,
		url: canonicalUrl,
		description: aboutDescription,
		inLanguage: siteLanguage,
		isAccessibleForFree: true,
		author,
		mainEntity: {
			'@type': 'WebApplication',
			name: siteName,
			url: buildAbsoluteUrl(origin, '/editor'),
			description: editorDescription,
			applicationCategory: 'DesignApplication',
			operatingSystem: 'Web',
			featureList: editorFeatureList,
		},
	};

	return buildSeoData(site, pathname, aboutTitle, aboutDescription, jsonLd);
}

/**
 * Creates head metadata for the custom 404 page.
 *
 * @param site - Site URL configured through Astro, if any.
 * @returns SEO values with noindex robots metadata.
 */
export function createNotFoundSeoData(site: URL | undefined): SeoData {
	const origin = resolveSiteOrigin(site);
	const canonicalUrl = buildAbsoluteUrl(origin, '/404');
	const title = `Page Not Found — ${siteName}`;
	const description = 'The page you requested does not exist or has moved.';
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebPage',
		name: title,
		url: canonicalUrl,
		description,
		inLanguage: siteLanguage,
	};

	return buildSeoData(site, '/404', title, description, jsonLd, 'noindex, follow');
}

/**
 * Builds robots.txt content that points crawlers to the sitemap index.
 *
 * @param sitemapUrl - Absolute URL of the sitemap index.
 * @returns robots.txt body.
 */
export function buildRobotsTxt(sitemapUrl: string): string {
	return ['User-agent: *', 'Allow: /', '', `Sitemap: ${sitemapUrl}`, ''].join('\n');
}

/**
 * Creates the robots.txt response pointing at the sitemap index.
 *
 * @param site - Site URL configured through Astro, if any.
 * @returns Plain-text HTTP response.
 */
export function createRobotsResponse(site: URL | undefined): Response {
	const origin = resolveSiteOrigin(site);
	const sitemapUrl = buildAbsoluteUrl(origin, '/sitemap-index.xml');
	return new Response(buildRobotsTxt(sitemapUrl), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
}
