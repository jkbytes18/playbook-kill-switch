import { hashOf, maps, mindmaps, readHash, type Item, type Lang, type MindMap } from './data.ts';
import { ListView } from './list.ts';
import { announcement, fillPanel } from './panel.ts';
import { above, collapseAll, expandAll, isExpanded, pathOfFocus, resetView, setFocus, startState, toggle, type MapState, type ViewName } from './state.ts';
import type { Drawing, DrawingOptions, Inset, Moment } from './view.ts';
import { View2d } from './view2d.ts';
import type { Scene3d } from './scene3d.ts';
import { mapWords } from './words.ts';

const box = document.querySelector<HTMLElement>('#mm');
if (box) start(box);

function start(app: HTMLElement): void {
  const lang: Lang = app.dataset['lang'] === 'en' ? 'en' : 'pt', w = mapWords[lang];
  const get = <T extends HTMLElement = HTMLElement>(s: string): T => { const el = app.querySelector<T>(s); if (!el) throw new Error(`Missing ${s}`); return el; };
  const stage = get('#mm-stage'), scene = get('#mm-scene'), panel = get('#mm-panel'), panelBody = get('#mm-panel-body'), hint = get('#mm-hint'), path = get('#mm-path'), live = get('#mm-live'), why = get('#mm-why'), whyText = get('#mm-why-text');
  const legend = get<HTMLDetailsElement>('#mm-legend'), exploreButton = get<HTMLButtonElement>('#mm-explore');
  const act = (name: string) => get<HTMLButtonElement>(`[data-do="${name}"]`);
  const still = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 63.99rem)'), phone = matchMedia('(max-width: 47.99rem)'), coarse = matchMedia('(pointer: coarse)');

  const states = new Map<string, MapState>();
  const first = readHash(location.hash);
  let state = stateOf(first?.map ?? maps[0] ?? fail());
  let drawing: (Drawing & { mark(level: number): void; stop(): void }) | null = null;
  let drawn: ViewName | null = null;
  let exploring = false, touch = coarse.matches, turning = false, level = 0;
  let moment: Moment = { hover: null, hold: null };
  let opener: 'stage' | 'list' | null = null;
  let ticket = 0;
  let started = false;

  function fail(): never { throw new Error('No maps'); }
  /** One state per map, kept while the page is open, so nothing is lost when switching (never stored: MAP-48). */
  function stateOf(map: MindMap): MapState {
    const kept = states.get(map.id) ?? startState(map);
    states.set(map.id, kept);
    return kept;
  }

  // Which view to open with (MAP-31) ------------------------------------------------------------------------------
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const lessData = matchMedia('(prefers-reduced-data: reduce)').matches || connection?.saveData === true;
  function canDo3d(): boolean {
    try {
      const probe = document.createElement('canvas'), gl = probe.getContext('webgl2');
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      return gl !== null;
    } catch { return false; }
  }
  const webgl = canDo3d();
  let view: ViewName = '3d';
  let reason = '';
  // Phones start with the list. The 3D code is not even fetched until the reader asks for the map.
  if (phone.matches) view = 'list'; else if (!webgl) { view = '2d'; reason = w.noWebgl; } else if (still.matches) { view = '2d'; reason = w.reducedMotion; } else if (lessData) { view = '2d'; reason = w.reducedData; }

  const list = new ListView(get('#lista'), maps.flatMap((m) => stateOf(m).index.items), lang, w, {
    focus: (item, keyboard) => { focus(item, keyboard ? 'list' : null); },
    toggle: flip,
    search,
    hover: (item) => { setMoment({ hover: item, hold: null }); },
  });

  // Space taken by the panels, so that the subject stays clear of them (MAP-21) --------------------------------------
  const inset = (): Inset => {
    const small = narrow.matches, open = !panel.hidden && view !== 'list', bar = get('.mm-controls');
    return {
      left: small || !legend.open ? 0 : legend.offsetWidth + 16, right: !small && open ? panel.offsetWidth + 16 : 0,
      top: small && !phone.matches ? 52 : 8, bottom: small && open ? panel.offsetHeight : bar.offsetHeight + 12,
    };
  };
  const options = (): DrawingOptions => ({
    host: scene, lang, still: still.matches, inset,
    moved: () => { stopTurning(); say(); },
    statusText: (item) => (item.node.status ? mindmaps.statuses[item.node.status][lang] : ''),
  });

  async function draw(): Promise<void> {
    const mine = ++ticket;
    if (view === 'list') { drop(); return; }
    if (view === '3d' && !webgl) { fall(w.noWebgl); return; }
    if (drawing && drawn === view) return;
    drop();
    if (view === '2d') { drawing = new View2d(options()); drawn = '2d'; } else {
      stage.classList.add('is-loading');
      try {
        // The only place where the 3D code is loaded (MAP-42).
        const { Scene3d } = await import('./scene3d.ts');
        if (mine !== ticket) return;
        drawing = new Scene3d(options(), () => { fall(w.lost); }) satisfies Scene3d;
        drawn = '3d';
      } catch { if (mine === ticket) fall(w.noWebgl); return; } finally { if (mine === ticket) stage.classList.remove('is-loading'); }
    }
    drawing.explore(!touch || exploring);
    drawing.show(state, { instant: true });
    if (level) drawing.mark(level);
  }
  /** Releases everything the drawing holds, graphics memory included (MAP-45). */
  function drop(): void { drawing?.dispose(); drawing = null; drawn = null; turning = false; stage.classList.remove('is-loading'); }
  /** 3D is not possible: go on in 2D with the same node selected (MAP-32). */
  function fall(text: string): void { drop(); reason = text; view = '2d'; show({ instant: true }); void draw(); }

  // Showing the state ------------------------------------------------------------------------------------------------
  function show(o: { move?: boolean; instant?: boolean } = {}): void {
    app.dataset['view'] = view;
    app.dataset['map'] = state.index.map.id;
    app.dataset['focus'] = state.focus?.id ?? '';
    stage.hidden = view === 'list';
    for (const a of app.querySelectorAll<HTMLAnchorElement>('a[data-map]')) if (a.dataset['map'] === state.index.map.id) { if (a.getAttribute('aria-current') !== 'true') { a.setAttribute('aria-current', 'true'); const row = a.closest('ul'); if (row) row.scrollLeft = a.offsetLeft - (row.clientWidth - a.offsetWidth) / 2 - row.offsetLeft; } } else a.removeAttribute('aria-current');
    for (const b of app.querySelectorAll('[data-view-name]')) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset['viewName'] === view));
    list.show(state);
    path.textContent = [state.index.map.button[lang], ...(state.focus ? pathOfFocus(state).slice(1).map((i) => i.node.label[lang]) : [w.overview])].join(' › ');
    if (state.focus) {
      panel.hidden = false;
      fillPanel(panelBody, state.focus, isExpanded(state, state.focus), lang, w, { go: (i, keyboard) => { focus(i, keyboard ? opener ?? 'stage' : null); }, toggle: flip, search });
    } else { panel.hidden = true; panel.classList.remove('is-tall'); }
    const wanted = hashOf(state.index.map, lang, state.focus?.id ?? null);
    // Not while the page opens: the browser would jump to that part of the list, past the title and the buttons.
    if (started && (readHash(location.hash)?.map !== state.index.map || location.hash !== wanted)) history.replaceState(null, '', wanted);
    const other = document.querySelector<HTMLAnchorElement>('#lang-switch');
    if (other) other.hash = hashOf(state.index.map, lang === 'pt' ? 'en' : 'pt', state.focus?.id ?? null);
    why.hidden = !reason || view !== '2d';
    whyText.textContent = reason;
    act('try3d').hidden = !webgl;
    act('rotate').hidden = view !== '3d' || still.matches || state.focus !== null;
    act('rotate').setAttribute('aria-label', turning ? w.pause : w.play);
    act('rotate').title = turning ? w.pause : w.play;
    act('rotate').setAttribute('aria-pressed', String(turning));
    legend.hidden = view === 'list';
    // In the full-screen map of a phone there is no page to scroll, so one finger always moves the map.
    exploreButton.hidden = !touch || view === 'list' || phone.matches;
    exploreButton.textContent = exploring ? w.leave : view === '3d' ? w.explore : w.explore2d;
    exploreButton.setAttribute('aria-pressed', String(exploring));
    say();
    if (drawing && drawn === view) drawing.show(state, o);
  }

  /** The hint matches what the reader can do right now, and how (MAP-26). */
  function say(): void {
    const h = w.hint, over = moment.hover !== null;
    hint.classList.toggle('is-over', over);
    hint.textContent = moment.hold ? h.holding : touch
      ? (phone.matches ? (view === '2d' ? h.full2d : h.full3d) : view === '2d' ? h.touch2d : exploring ? h.touchExplore : state.focus ? h.touchFocus : h.touch)
      : (over ? h.mouseNode : view === '2d' ? h.mouse2d : state.focus ? h.mouseFocus : h.mouse);
  }

  function focus(item: Item | null, by: 'stage' | 'list' | null = null): void {
    stopTurning();
    setFocus(state, item);
    if (by) opener = by;
    show();
    live.textContent = item ? announcement(item, lang, w) : `${state.index.map.button[lang]}: ${w.overview}`;
    if (item && by) panelBody.querySelector<HTMLElement>('#mm-title')?.focus({ preventScroll: true });
    if (item && view === 'list') list.reveal();
  }
  function flip(item: Item): void {
    const had = panelBody.contains(document.activeElement);
    toggle(state, item);
    show();
    if (had) panelBody.querySelector<HTMLElement>('[data-act="toggle"]')?.focus({ preventScroll: true });
    live.textContent = `${item.node.label[lang]}: ${isExpanded(state, item) ? w.collapse : w.expand}`;
  }
  function close(): void {
    const inside = panel.contains(document.activeElement);
    focus(null);
    if (inside || opener) { if (view === 'list') list.enter(); else stage.focus({ preventScroll: true }); }
    opener = null;
  }
  /** Opens the site's search with the name of a node. Only its id goes in the address, never text. */
  function search(item: Item): void { location.assign(`${app.dataset['search'] ?? '/'}#mapa=${item.id}`); }
  function setMoment(m: Moment): void {
    if (m.hover === moment.hover && m.hold === null && moment.hold === null) return;
    moment = m;
    stage.classList.toggle('is-over', m.hover !== null);
    drawing?.moment(m);
    say();
  }

  // Changing map or view ---------------------------------------------------------------------------------------------
  let swap = 0;
  function openMap(map: MindMap, id: string | null = null): void {
    stopTurning();
    const same = map.id === state.index.map.id;
    const next = stateOf(map);
    if (id !== null || same) setFocus(next, id ? next.index.byId.get(id) ?? null : null);
    clearTimeout(swap);
    if (same || view === 'list' || still.matches) { state = next; moment = { hover: null, hold: null }; show(); announceMap(); return; }
    // Fade out, build, fade in: well under one second (MAP-15).
    state = next;
    moment = { hover: null, hold: null };
    stage.classList.add('is-swapping');
    swap = window.setTimeout(() => { show({ instant: true }); stage.classList.remove('is-swapping'); announceMap(); }, 220);
  }
  function announceMap(): void { live.textContent = state.focus ? announcement(state.focus, lang, w) : state.index.map.button[lang]; }
  function setView(next: ViewName): void {
    if (next === view) return;
    if (next !== '2d') reason = '';
    view = next;
    exploring = phone.matches && next !== 'list';
    show({ instant: true });
    void draw();
    if (next === 'list') list.reveal();
    if (phone.matches && app.classList.contains('is-full') !== (next !== 'list')) full();
  }
  function stopTurning(): void { if (!turning) return; turning = false; drawing?.rotate(false); act('rotate').setAttribute('aria-pressed', 'false'); act('rotate').setAttribute('aria-label', w.play); }
  function setExploring(on: boolean): void { exploring = on; drawing?.explore(on || !touch); show({ move: false }); }

  const actions: Record<string, () => void> = {
    reset: () => { stopTurning(); resetView(state); show(); live.textContent = w.overview; },
    in: () => { drawing?.zoom(1.35); },
    out: () => { drawing?.zoom(1 / 1.35); },
    expand: () => { expandAll(state); show(); },
    collapse: () => { collapseAll(state); show(); },
    full: () => { full(); },
    leave: () => { full(); },
    link: () => {
      const address = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ?? '';
      navigator.clipboard.writeText(address + hashOf(state.index.map, lang, state.focus?.id ?? null)).then(() => { tell(w.copied); }, () => { tell(w.copyFailed); });
    },
    rotate: () => { turning = !turning; drawing?.rotate(turning); show({ move: false }); },
    explore: () => { setExploring(!exploring); },
    try3d: () => { setView('3d'); },
    open3d: () => { setView('3d'); stage.focus({ preventScroll: true }); },
    list: () => { setView('list'); list.enter(); },
    close,
    tall: () => { panel.classList.toggle('is-tall'); drawing?.show(state); },
    up: () => { focus(above(state)); },
  };
  let telling = 0;
  function tell(text: string): void {
    const toast = document.querySelector('#toast');
    if (!toast) return;
    toast.textContent = text;
    clearTimeout(telling);
    telling = window.setTimeout(() => { toast.textContent = ''; }, 4000);
  }
  function full(): void {
    const on = !app.classList.contains('is-full');
    // Phones without the full-screen function still get the whole window.
    if (on && document.fullscreenEnabled) app.requestFullscreen().catch(() => { /* The class alone fills the window. */ });
    else if (!on && document.fullscreenElement) void document.exitFullscreen();
    setFull(on);
  }
  function setFull(on: boolean): void {
    app.classList.toggle('is-full', on);
    document.documentElement.classList.toggle('mm-locked', on);
    const b = act('full'), name = on ? w.fullOff : w.fullOn;
    b.setAttribute('aria-label', name);
    b.title = name;
    b.setAttribute('aria-pressed', String(on));
    drawing?.resize();
    if (drawing) drawing.show(state, { instant: true });
    // Leaving the map on a phone leads back to the list.
    if (!on && phone.matches && view !== 'list') { setView('list'); act('open3d').focus(); }
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && app.classList.contains('is-full')) setFull(false); });

  app.addEventListener('click', (e) => {
    const target = e.target as Element, button = target.closest<HTMLElement>('[data-do]');
    if (button) { e.preventDefault(); actions[button.dataset['do'] ?? '']?.(); return; }
    const name = target.closest<HTMLElement>('[data-view-name]')?.dataset['viewName'];
    if (name === '3d' || name === '2d' || name === 'list') { setView(name); return; }
    const map = maps.find((m) => m.id === target.closest<HTMLElement>('a[data-map]')?.dataset['map']);
    if (map) { e.preventDefault(); openMap(map); }
  });

  // Legend (MAP-17)
  for (const b of legend.querySelectorAll<HTMLButtonElement>('[data-level]')) {
    const n = Number(b.dataset['level']);
    const mark = (value: number): void => { drawing?.mark(value); };
    b.addEventListener('click', () => { level = level === n ? 0 : n; for (const x of legend.querySelectorAll<HTMLElement>('[data-level]')) x.setAttribute('aria-pressed', String(Number(x.dataset['level']) === level)); mark(level); });
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') mark(n); });
    b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') mark(level); });
  }
  legend.addEventListener('toggle', () => { if (drawing) { drawing.resize(); drawing.show(state, { instant: still.matches }); } });

  gestures();
  keys();
  sheet();
  printing();

  // Mouse and touch (section 6) --------------------------------------------------------------------------------------
  function gestures(): void {
    const fingers = new Map<number, { x: number; y: number }>();
    let down: { x: number; y: number; time: number; item: Item | null; moved: boolean; held: boolean; right: boolean } | null = null;
    let holding = 0, lastClick: { item: Item | null; time: number; x: number; y: number } | null = null, spread = 0;
    const at = (e: PointerEvent | MouseEvent) => { const r = scene.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const reach = (): number => (touch ? 24 : 12);
    const endHold = (): void => { cancelAnimationFrame(holding); if (moment.hold) setMoment({ hover: moment.hover, hold: null }); };

    // In the capture phase, so that the orbit controls find out first whether they may act.
    scene.addEventListener('pointerdown', (e) => {
      const was = touch;
      touch = e.pointerType === 'touch';
      if (was !== touch) { drawing?.explore(!touch || exploring); show({ move: false }); }
      const p = at(e);
      fingers.set(e.pointerId, p);
      if (fingers.size > 1) { endHold(); if (down) down.moved = true; spread = 0; return; }
      drawing?.stop();
      const item = drawing?.pick(p.x, p.y, reach()) ?? null;
      down = { ...p, time: e.timeStamp, item, moved: false, held: false, right: e.button !== 0 };
      if (view === '2d' && (!touch || exploring)) scene.setPointerCapture(e.pointerId);
      if (!item || down.right || item.children.length === 0) return;
      const begin = performance.now(), mine = down;
      const step = (time: number): void => {
        if (down !== mine || mine.moved) return;
        const share = Math.min(1, (time - begin) / 1000);
        // The ring shows after a moment, so that it does not flash on a plain click.
        if (share > 0.18) setMoment({ hover: moment.hover, hold: { item, share } });
        if (share >= 1) { mine.held = true; endHold(); flip(item); return; }
        holding = requestAnimationFrame(step);
      };
      holding = requestAnimationFrame(step);
    }, { capture: true });

    scene.addEventListener('pointermove', (e) => {
      const p = at(e), before = fingers.get(e.pointerId);
      if (!down) { if (e.pointerType === 'mouse') setMoment({ hover: drawing?.pick(p.x, p.y, 10) ?? null, hold: null }); return; }
      if (!before) return;
      if (view === '2d' && (!touch || exploring)) {
        if (fingers.size === 1 && (down.moved || far(p, down))) drawing?.pan(p.x - before.x, p.y - before.y);
        if (fingers.size === 2) {
          const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
          if (other) { const now = Math.hypot(p.x - other.x, p.y - other.y); if (spread > 0) drawing?.zoom(now / spread); spread = now; }
        }
      }
      fingers.set(e.pointerId, p);
      if (!down.moved && far(p, down)) { down.moved = true; endHold(); }
    });
    const far = (a: { x: number; y: number }, b: { x: number; y: number }): boolean => Math.hypot(a.x - b.x, a.y - b.y) > (touch ? 10 : 5);

    scene.addEventListener('pointerup', (e) => {
      fingers.delete(e.pointerId);
      endHold();
      const d = down;
      if (fingers.size > 0) return;
      down = null;
      // Never a click at the end of a drag or of a hold (MAP-23).
      if (!d || d.moved || d.held || d.right) return;
      const twice = lastClick !== null && e.timeStamp - lastClick.time < 350 && Math.hypot(lastClick.x - d.x, lastClick.y - d.y) < 12;
      // The first click acts at once. A second one on the same spot, whatever flew there meanwhile, belongs to the first.
      if (twice && !touch) { const item = lastClick?.item; lastClick = null; if (item) search(item); return; }
      lastClick = { item: d.item, time: e.timeStamp, x: d.x, y: d.y };
      if (d.item) focus(d.item); else if (state.focus) focus(above(state));
    });
    scene.addEventListener('pointercancel', (e) => { fingers.delete(e.pointerId); endHold(); down = null; });
    scene.addEventListener('pointerleave', (e) => { if (!down && e.pointerType === 'mouse') setMoment({ hover: null, hold: null }); });
    // A tap opens the details under the finger. Without this, the browser would then click whatever has just appeared there.
    scene.addEventListener('touchend', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    scene.addEventListener('contextmenu', (e) => { e.preventDefault(); });
  }

  // Keyboard, only while the map itself has the focus (MAP-24) ---------------------------------------------------------
  function keys(): void {
    const turn = 0.14, step = 46;
    stage.addEventListener('keydown', (e) => {
      if (e.target !== stage || e.ctrlKey || e.metaKey || e.altKey) return;
      const at = state.focus;
      const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
      const arrow = arrows[e.key];
      const act: (() => void) | undefined = arrow
        ? () => { stopTurning(); if (e.shiftKey) drawing?.pan(-arrow[0] * step, arrow[1] * step); else drawing?.orbit(arrow[0] * turn, arrow[1] * turn); }
        : ({
          Enter: () => { focus(moment.hover ?? at?.children[0] ?? (at ? at : state.index.root), 'stage'); },
          ' ': () => { flip(at ?? state.index.root); },
          s: () => { search(at ?? state.index.root); }, S: () => { search(at ?? state.index.root); },
          '+': actions['in'], '=': actions['in'], '-': actions['out'], '0': actions['reset'],
          Escape: () => { if (at) focus(above(state)); else if (app.classList.contains('is-full')) full(); },
          Backspace: () => { if (at) focus(above(state)); },
        } as Record<string, (() => void) | undefined>)[e.key];
      if (!act) return;
      e.preventDefault();
      act();
    });
    panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } });
  }

  /** On phones the details are a sheet that can be dragged up or down by its handle (MAP-19). */
  function sheet(): void {
    const handle = get('.mm-handle');
    let from = 0;
    handle.addEventListener('pointerdown', (e) => { from = e.clientY; handle.setPointerCapture(e.pointerId); });
    handle.addEventListener('pointerup', (e) => {
      const moved = e.clientY - from;
      if (Math.abs(moved) < 24) return;
      // The click that follows a drag must not undo it.
      handle.addEventListener('click', (c) => { c.stopImmediatePropagation(); c.preventDefault(); }, { once: true, capture: true });
      const tall = panel.classList.contains('is-tall');
      if (moved > 0 && !tall) { close(); return; }
      panel.classList.toggle('is-tall', moved < 0);
      drawing?.show(state);
    });
  }

  /** Paper gets the whole map as a flat drawing, whatever is on screen (MAP-29). */
  function printing(): void {
    const paper = get('#mm-print');
    addEventListener('beforeprint', () => {
      paper.hidden = false;
      const whole = startState(state.index.map);
      expandAll(whole);
      const flat = new View2d({ ...options(), host: paper, still: true, inset: () => ({ left: 0, right: 0, top: 0, bottom: 0 }) });
      flat.paper = true;
      flat.show(whole, { instant: true });
      flat.frame();
    });
    addEventListener('afterprint', () => { paper.replaceChildren(); paper.hidden = true; });
  }

  // Start ------------------------------------------------------------------------------------------------------------
  if (first?.id) setFocus(state, state.index.byId.get(first.id) ?? null);
  app.classList.add('is-on');
  for (const el of app.querySelectorAll<HTMLElement>('[data-script]')) el.hidden = false;
  act('open3d').hidden = !webgl;
  legend.open = !narrow.matches;
  const asked = location.hash !== '' && first !== null;
  show({ instant: true });
  started = true;
  if (asked) app.scrollIntoView({ block: 'start' });
  addEventListener('hashchange', () => { const to = readHash(location.hash); if (to) openMap(to.map, to.id); else show(); });
  let sizing = 0;
  new ResizeObserver(() => { cancelAnimationFrame(sizing); sizing = requestAnimationFrame(() => { if (drawing) { drawing.resize(); drawing.show(state, { instant: true }); } }); }).observe(scene);
  still.addEventListener('change', () => { if (drawing) { drop(); void draw(); show({ instant: true }); } });
  // Only after the page itself is ready to use (MAP-42).
  const soon = (): void => { if ('requestIdleCallback' in window) requestIdleCallback(() => { void draw(); }, { timeout: 1200 }); else setTimeout(() => { void draw(); }, 60); };
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true });
}
