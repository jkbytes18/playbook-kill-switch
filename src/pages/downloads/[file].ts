import type { APIRoute, GetStaticPaths } from 'astro';
import { downloads, type Download } from '../../data/downloads.ts';

// Written once at build time as plain files. Nothing runs on the host.
export const getStaticPaths = (() => downloads.map((d) => ({ params: { file: d.file }, props: { ...d } }))) satisfies GetStaticPaths;

export const GET: APIRoute<Download> = ({ props }) => new Response(new Uint8Array(props.content()));
