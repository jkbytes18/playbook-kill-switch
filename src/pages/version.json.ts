import type { APIRoute } from 'astro';
import { build } from '../data/site.ts';

// Written once at build time. An open page compares it with its own version.
export const GET: APIRoute = () => new Response(JSON.stringify({ build }));
