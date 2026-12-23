import type { APIRoute, GetStaticPaths } from 'astro';
import { template, templateFile } from '../../data/downloads.ts';
import type { Lang } from '../../i18n/index.ts';

// Written once at build time as a plain file. Nothing runs on the host.
export const getStaticPaths = (() =>
  (['pt', 'en'] as const).map((lang) => ({ params: { file: templateFile[lang] }, props: { lang } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ lang: Lang }> = ({ props }) => new Response(new Uint8Array(template(props.lang)));
