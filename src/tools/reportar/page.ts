// The alert tool (SPEC section 10). What is typed lives only in the fields and in this page's memory.
// It leaves only through the share menu, a saved image or the clipboard, each started by a tap.
// eslint.config.mjs forbids every way to send, store or log data in this folder.
import { blocks, cleanField, contentOf, exampleText, messageOf, problemsIn, textFieldNames, textFields, type Alert, type TextField } from './alert.ts';
import { draw } from './image.ts';
import { tlpIds, words, type AlertLang } from './words.ts';

const get = <T extends HTMLElement>(id: string, kind: new () => T): T => {
  const e = document.getElementById(id);
  if (!(e instanceof kind)) throw new Error('alert tool: page is incomplete');
  return e;
};
const pageLang: AlertLang = document.documentElement.lang === 'en' ? 'en' : 'pt';
const tool = get('alert-tool', HTMLDivElement);
const text = Object.fromEntries(textFieldNames.map((f) => [f, get(`a-${f}`, HTMLElement)])) as Record<TextField, HTMLInputElement | HTMLTextAreaElement>;
const when = get('a-when', HTMLInputElement);
const activated = get('a-activated', HTMLInputElement);
const drill = get('a-drill', HTMLInputElement);
const [tlp, type, iface, endpoint, level] = ['a-tlp', 'a-type', 'a-interface', 'a-endpoint', 'a-level'].map((id) => get(id, HTMLSelectElement)) as
  [HTMLSelectElement, HTMLSelectElement, HTMLSelectElement, HTMLSelectElement, HTMLSelectElement];
const red = get('a-red', HTMLInputElement);
const redRow = get('a-red-row', HTMLLabelElement);
const question = get('a-confirm', HTMLDivElement);
const canvas = get('a-canvas', HTMLCanvasElement);
const output = get('a-text', HTMLPreElement);
const message = get('a-message', HTMLDivElement);
const share = get('a-share', HTMLButtonElement);
const fileName = pageLang === 'pt' ? 'alerta.png' : 'alert.png';

const radio = (name: string) => [...tool.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)];
const picked = (name: string): string => radio(name).find((r) => r.checked)?.value ?? '';
const pick = (name: string, value: string) => { for (const r of radio(name)) r.checked = r.value === value; };

let whenTouched = false;
let changed = false;
let wanted: 'blank' | 'example' = 'blank';
const addresses = new Set<string>();

function now(): string {
  const d = new Date();
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}`;
}

function read(): Alert {
  const lang: AlertLang = picked('lang') === 'en' ? 'en' : 'pt';
  // Wording from the site's own lists, in the language of the alert.
  const listed = (s: HTMLSelectElement) => s.selectedOptions[0]?.dataset[lang] ?? '';
  const cut = level.value !== '' && level.value !== 'none';
  return {
    lang, drill: drill.checked, severity: Number(picked('severity')), status: Number(picked('status')),
    tlp: tlpIds.find((id) => id === tlp.value) ?? 'TLP:RED',
    type: type.value === '' ? null : Number(type.value),
    when: when.value, endpoint: endpoint.value === 'external' || endpoint.value === 'internal' ? endpoint.value : '',
    interface: listed(iface), level: listed(level), activatedAt: cut ? activated.value : '',
    text: Object.fromEntries(textFieldNames.map((f) => [f, cleanField(f, text[f].value)])) as Record<TextField, string>,
  };
}

const controlOf = (field: string): HTMLElement => get(`a-${field}`, HTMLElement);
const labelOf = (field: string): string => tool.querySelector(`label[for="a-${field}"]`)?.textContent ?? '';

function say(lines: string[], bad = false): void {
  // Unchanged messages stay as they are, or a screen reader would repeat them at every key.
  if (lines.join() === [...message.children].map((p) => p.textContent).join() && message.classList.contains('bad') === bad) return;
  message.replaceChildren(...lines.map((l) => {
    const p = document.createElement('p');
    p.textContent = l;
    return p;
  }));
  message.classList.toggle('bad', bad);
}

/** Shows card numbers and internal details at once. Missing fields appear only when the user tries to share. */
function report(a: Alert, trying: boolean): boolean {
  const problems = problemsIn(a);
  const lines = (['card', 'missing', 'internal'] as const).flatMap((kind) => {
    const fields = problems.filter((p) => p.kind === kind && (trying || kind !== 'missing')).map((p) => labelOf(p.field));
    return fields.length ? [`${tool.dataset[kind] ?? ''} ${fields.join(', ')}.`] : [];
  });
  for (const f of [...textFieldNames, 'type', 'when']) {
    controlOf(f).toggleAttribute('aria-invalid', false);
    if (problems.some((p) => p.field === f && blocks(p) && (trying || p.kind === 'card'))) controlOf(f).setAttribute('aria-invalid', 'true');
  }
  const stop = problems.find(blocks);
  const redStop = a.tlp === 'TLP:RED' && !red.checked;
  if (trying && !stop && redStop) lines.push(tool.dataset['red'] ?? '');
  say(lines, !!stop || (trying && redStop));
  if (trying && (stop || redStop)) (stop ? controlOf(stop.field) : red).focus();
  return !stop && !redStop;
}

/**
 * Makes the image file at once, without waiting for the browser to be idle.
 * Phones open the share menu only straight after a tap, so nothing may come in between.
 */
function make(a: Alert): File | null {
  const c = document.createElement('canvas');
  draw(c, contentOf(a), a.severity);
  const encoded = c.toDataURL('image/png').split(',')[1];
  c.width = c.height = 0;
  if (!encoded) return null;
  const bytes = Uint8Array.from(atob(encoded), (x) => x.charCodeAt(0));
  return new File([bytes], fileName, { type: 'image/png' });
}

function update(): void {
  const cut = level.value !== '' && level.value !== 'none';
  activated.disabled = !cut;
  if (!cut) activated.value = '';
  redRow.hidden = tlp.value !== 'TLP:RED';
  if (redRow.hidden) red.checked = false;
  const a = read();
  get('a-tlp-h', HTMLSpanElement).textContent = words[pageLang].tlp[a.tlp];
  output.textContent = messageOf(a);
  draw(canvas, contentOf(a), a.severity);
  report(a, false);
}

function forgetAddresses(): void {
  for (const url of addresses) URL.revokeObjectURL(url);
  addresses.clear();
}

/** Puts every field back to its starting value. Runs on arrival, on leaving and when the browser brings the page back (REP-7). */
function reset(example = false): void {
  const lang = pageLang;
  const sample = example ? exampleText(lang) : null;
  for (const f of textFieldNames) text[f].value = sample?.[f] ?? '';
  pick('severity', example ? '1' : '0');
  pick('status', '0');
  pick('lang', lang);
  drill.checked = example;
  red.checked = false;
  tlp.value = 'TLP:AMBER';
  type.value = example ? '0' : '';
  iface.value = example ? 'mobile-apis' : '';
  endpoint.value = example ? 'external' : '';
  level.value = example ? 'none' : '';
  activated.value = '';
  when.value = now();
  whenTouched = changed = false;
  question.hidden = true;
  forgetAddresses();
  update();
}

/** The example and the clear button replace what was typed, so they ask first if there is anything to lose. */
function replaceWith(next: typeof wanted): void {
  wanted = next;
  if (!changed) return apply();
  question.hidden = false;
  get('a-no', HTMLButtonElement).focus();
}
function apply(): void {
  reset(wanted === 'example');
  say(wanted === 'blank' ? [tool.dataset['cleared'] ?? ''] : []);
  text.institution.focus();
}

function onEdit(e: Event): void {
  changed = true;
  question.hidden = true;
  if (e.target === when) whenTouched = true;
  else if (!whenTouched) when.value = now();
  if (e.target === iface) {
    const kind = iface.selectedOptions[0]?.dataset['kind'];
    if (kind) endpoint.value = kind;
  }
  if (e.target === level && !activated.value) {
    activated.disabled = false;
    activated.value = now();
  }
  if (e.target === tlp) red.checked = false;
  update();
}

tool.addEventListener('input', onEdit);
get('a-clear', HTMLButtonElement).addEventListener('click', () => { replaceWith('blank'); });
get('a-example', HTMLButtonElement).addEventListener('click', () => { replaceWith('example'); });
get('a-yes', HTMLButtonElement).addEventListener('click', apply);
get('a-no', HTMLButtonElement).addEventListener('click', () => {
  question.hidden = true;
  get(wanted === 'blank' ? 'a-clear' : 'a-example', HTMLButtonElement).focus();
});
get('a-chips', HTMLParagraphElement).addEventListener('click', (e) => {
  const button = e.target instanceof Element ? e.target.closest('button') : null;
  const action = button && words[picked('lang') === 'en' ? 'en' : 'pt'].actions[Number(button.dataset['quick'])];
  if (!action || text.act.value.includes(action)) return;
  const next = `${text.act.value.trim()}\n${action}`.trim();
  if (next.length > textFields.act.max) return;
  text.act.value = next;
  changed = true;
  update();
});

get('a-copy', HTMLButtonElement).addEventListener('click', () => {
  if (!report(read(), true)) return;
  navigator.clipboard.writeText(output.textContent).then(
    () => { say([tool.dataset['copied'] ?? '']); },
    () => {
      getSelection()?.selectAllChildren(output);
      say([tool.dataset['notCopied'] ?? ''], true);
    },
  );
});
get('a-save', HTMLButtonElement).addEventListener('click', () => {
  const a = read();
  if (!report(a, true)) return;
  const file = make(a);
  if (!file) { say([tool.dataset['notSaved'] ?? ''], true); return; }
  forgetAddresses();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  addresses.add(link.href);
  link.download = fileName;
  link.click();
  window.setTimeout(forgetAddresses, 10_000);
  say([tool.dataset['saved'] ?? '']);
});
share.addEventListener('click', () => {
  const a = read();
  if (!report(a, true)) return;
  const file = make(a);
  if (!file) { say([tool.dataset['notSaved'] ?? ''], true); return; }
  const started = performance.now();
  navigator.share({ files: [file] }).catch((e: unknown) => {
    // Closing the menu is normal. A refusal within an instant means that no menu opened.
    if (e instanceof DOMException && e.name === 'AbortError' && performance.now() - started > 400) return;
    say([tool.dataset['notShared'] ?? ''], true);
  });
});

const probe = new File([''], fileName, { type: 'image/png' });
const canShare = 'share' in navigator && 'canShare' in navigator && navigator.canShare({ files: [probe] });
share.hidden = !canShare;
get('a-save', HTMLButtonElement).classList.toggle('primary', !canShare);

// Browsers may put typed text back after a reload, or keep the whole page when the user leaves.
addEventListener('pagehide', () => { reset(); });
addEventListener('pageshow', () => {
  reset();
  tool.classList.remove('waiting');
});
