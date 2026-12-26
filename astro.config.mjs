import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const fallbackSite = 'https://cv.ditorifki.my.id';
const site = process.env.SITE_URL ?? fallbackSite;

export default defineConfig({
	site,
	integrations: [
		react(),
		sitemap({
			filter: (page) => {
				const pathname = new URL(page).pathname;
				return !pathname.startsWith('/404');
			},
		}),
	],
	vite: {
		plugins: [tailwindcss()],
	},
});
