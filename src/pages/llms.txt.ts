import type { APIRoute } from 'astro';
import { createLlmsResponse } from '@/lib/site/llms';

export const prerender = true;

export const GET: APIRoute = ({ site }) => createLlmsResponse(site);
