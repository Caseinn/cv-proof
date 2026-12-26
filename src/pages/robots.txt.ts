import type { APIRoute } from 'astro';
import { createRobotsResponse } from '@/lib/site/seo';

export const prerender = true;

export const GET: APIRoute = ({ site }) => createRobotsResponse(site);
