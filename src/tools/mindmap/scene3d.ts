import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PerspectiveCamera, Points, RingGeometry, Scene, ShaderMaterial, SphereGeometry, WebGLRenderer, type Object3D, type ShaderOptions } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { axes, between, bestDirection, fieldOfView, fitDistance, tangent, type Ball, type View } from './camera.ts';
import { isOpen, type Item, type MapIndex } from './data.ts';
import { make } from './dom.ts';
import { Labels, type Spot } from './labels.ts';
import { add, colourOf, cross, haloScale, layout3d, length, radiusOf, ringScale, sub, unit, type Vec } from './layout.ts';
import { brightness, rolesOf, visibleItems, type MapState, type Role } from './state.ts';
import { clamp, type Drawing, type DrawingOptions, type Moment } from './view.ts';

const flightTime = 1050;
const segments = 22;
const stars = 380;
/** The focused node's halo takes about this share of the scene's width (MAP-21). */
const focusShare = 0.15;

const rgb = (hex: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
/** The same every time: nothing in the scene is left to chance. */
const steady = (n: number): number => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

const depthFade = /* glsl */ `
  uniform float near; uniform float far; uniform float close;
  // Far nodes dim. Whatever comes right up to the camera dissolves, so it never blocks the view.
  float fade(float depth) { return mix(1.0, 0.34, smoothstep(near, far, depth)) * smoothstep(close, close * 2.6, depth); }`;
// Each node is one instance of a shared shape: a few draw calls for the whole map (MAP-44).
const instance = /* glsl */ `
  attribute vec3 at; attribute float size; attribute vec3 tint; attribute float light;
  uniform float close;
  varying vec3 vTint; varying float vLight; varying vec3 vNormal2; varying vec3 vEye;`;

function material(options: Omit<ShaderOptions, 'uniforms'>, uniforms: ShaderOptions['uniforms']): ShaderMaterial {
  return new ShaderMaterial({ transparent: true, ...options, uniforms });
}

export class Scene3d implements Drawing {
  private readonly canvas = make('canvas', 'mm-canvas');
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(fieldOfView, 1, 1, 6000);
  private readonly controls: OrbitControls;
  private readonly labels: Labels;
  private readonly uniforms = { near: { value: 100 }, close: { value: 10 }, far: { value: 1000 }, spin: { value: 0 }, screen: { value: [1, 1] }, dense: { value: 1 } };
  private readonly o: DrawingOptions;
  private readonly watch: IntersectionObserver;

  private index: MapIndex | null = null;
  private tall = false;
  private at = new Map<string, Vec>();
  private parts: { object: Object3D; free: () => void }[] = [];
  private sizes = new Float32Array(0);
  private lights = new Float32Array(0);
  private spins = new Float32Array(0);
  private goalSize = new Float32Array(0);
  private goalLight = new Float32Array(0);
  private changing: BufferAttribute[] = [];
  private linkLight: BufferAttribute | null = null;
  private linkWide: BufferAttribute | null = null;
  private linked: Item[] = [];
  private roleOf: (item: Item) => Role = () => 'other';
  private state: MapState | null = null;
  private now: Moment = { hover: null, hold: null };
  private marked = 0;
  private flight: { from: View; to: View; start: number } | null = null;
  private shift = { x: 0, y: 0 };
  private shiftFrom = { x: 0, y: 0 };
  private shiftTo = { x: 0, y: 0 };
  private home: View = { target: { x: 0, y: 0, z: 0 }, direction: { x: 0, y: 0, z: 1 }, distance: 900 };
  private readonly on = new Map<string, { x: number; y: number; r: number; depth: number; weight: number }>();
  private width = 1;
  private height = 1;
  private frameId = 0;
  private last = 0;
  /** When the camera last moved. */
  private moved = 0;
  private settling = false;
  private seen = true;
  private slow = 0;
  private density: number;
  private touched = 0;
  private turning = false;
  private gone = false;
  frames = 0;

  constructor(o: DrawingOptions, lost: () => void) {
    this.o = o;
    this.labels = new Labels(o.lang, o.statusText);
    this.density = Math.min(2, devicePixelRatio || 1);
    this.renderer = new WebGLRenderer({ canvas: this.canvas, antialias: true, stencil: false, powerPreference: 'low-power' });
    this.renderer.setClearColor(0x03080b, 1);
    this.canvas.setAttribute('aria-hidden', 'true');
    o.host.append(this.canvas, this.labels.svg);
    this.controls = new OrbitControls(this.camera, this.canvas);
    Object.assign(this.controls, { enableDamping: false, minPolarAngle: 0.25, maxPolarAngle: Math.PI - 0.25, rotateSpeed: 0.85, zoomSpeed: 0.9, autoRotateSpeed: 0.7 });
    this.controls.addEventListener('change', () => { this.moved = performance.now(); this.wake(); });
    this.controls.addEventListener('start', () => { this.stop(); this.touched = performance.now(); o.moved(); });
    // At the end of the zoom range the wheel scrolls the page again (MAP-20).
    this.canvas.addEventListener('wheel', this.release, { capture: true, passive: true });
    this.canvas.addEventListener('webglcontextlost', (e) => {
      if (this.gone) return;
      e.preventDefault();
      // The browser may give the 3D back within moments. If it does not, the 2D view takes over (MAP-32).
      this.waiting = window.setTimeout(lost, 1500);
    });
    this.canvas.addEventListener('webglcontextrestored', () => { clearTimeout(this.waiting); this.wake(); });
    this.watch = new IntersectionObserver(([entry]) => { this.seen = entry?.isIntersecting ?? true; this.wake(); });
    this.watch.observe(o.host);
    document.addEventListener('visibilitychange', this.wake);
    this.explore(!matchMedia('(pointer: coarse)').matches);
    this.addStars();
    this.resize();
  }
  private waiting = 0;
  private readonly release = (e: WheelEvent): void => {
    const d = this.view().distance;
    if (e.deltaY > 0 ? d >= this.controls.maxDistance * 0.995 : d <= this.controls.minDistance * 1.005) e.stopImmediatePropagation();
  };

  // Building ------------------------------------------------------------------------------------------------------

  private keep(object: Object3D, ...free: { dispose(): void }[]): void {
    object.frustumCulled = false;
    this.scene.add(object);
    this.parts.push({ object, free: () => { for (const f of free) f.dispose(); } });
  }

  private addStars(): void {
    const points = new Float32Array(stars * 3), size = new Float32Array(stars);
    for (let i = 0; i < stars; i++) {
      const y = 1 - 2 * steady(i), turn = steady(i + 500) * Math.PI * 2, r = Math.sqrt(1 - y * y);
      points.set([Math.cos(turn) * r * 2600, y * 2600, Math.sin(turn) * r * 2600], i * 3);
      size[i] = 1 + steady(i + 900) * 1.4;
    }
    const g = new BufferGeometry().setAttribute('position', new BufferAttribute(points, 3)).setAttribute('size', new BufferAttribute(size, 1));
    const m = material({
      depthWrite: false,
      vertexShader: 'attribute float size; uniform float dense; varying float v; void main() { v = size; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = size * dense; }',
      fragmentShader: 'varying float v; void main() { gl_FragColor = vec4(0.72, 0.8, 1.0, 0.16 + v * 0.16); }',
    }, { dense: this.uniforms.dense });
    const object = new Points(g, m);
    object.frustumCulled = false;
    this.scene.add(object);
    this.sky = { object, free: () => { g.dispose(); m.dispose(); } };
  }
  private sky: { object: Object3D; free: () => void } | null = null;

  private clear(): void {
    for (const p of this.parts) { this.scene.remove(p.object); p.free(); }
    this.parts = [];
    this.changing = [];
    this.on.clear();
  }

  private build(index: MapIndex): void {
    this.clear();
    this.index = index;
    this.at = layout3d(index, this.tall);
    const { items } = index, n = items.length;
    [this.sizes, this.lights, this.spins, this.goalSize, this.goalLight] = [0, 1, 2, 3, 4].map(() => new Float32Array(n)) as [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>];
    const at = new Float32Array(n * 3), tint = new Float32Array(n * 3), tilt = new Float32Array(n * 2), dash = new Float32Array(n);
    items.forEach((item, i) => {
      const p = this.position(item);
      at.set([p.x, p.y, p.z], i * 3);
      tint.set(rgb(colourOf(item.level)), i * 3);
      tilt.set([1.12 + steady(i) * 0.32, (steady(i + 50) - 0.5) * 0.9], i * 2);
      dash[i] = isOpen(item.node.status) ? 1 : 0;
    });
    const fixed = (a: Float32Array, size: number) => new InstancedBufferAttribute(a, size);
    const live = (a: Float32Array) => { const b = new InstancedBufferAttribute(a, 1).setUsage(DynamicDrawUsage); this.changing.push(b); return b; };
    const shared = { at: fixed(at, 3), tint: fixed(tint, 3), tilt: fixed(tilt, 2), dash: fixed(dash, 1), size: live(this.sizes), light: live(this.lights), turn: live(this.spins) };
    const shape = (from: BufferGeometry): InstancedBufferGeometry => {
      const g = new InstancedBufferGeometry();
      for (const name of ['position', 'normal']) { const a = from.attributes[name]; if (a) g.setAttribute(name, a); }
      g.setIndex(from.index);
      for (const [name, a] of Object.entries(shared)) g.setAttribute(name, a);
      g.instanceCount = n;
      return g;
    };
    const { near, far, close, spin } = this.uniforms;
    const ball = (scale: number, pass: string) => /* glsl */ `${instance}
      void main() {
        vec4 p = modelViewMatrix * vec4(at + position * size * ${scale.toFixed(2)}, 1.0);
        vTint = tint; vLight = light; vNormal2 = normalize(normalMatrix * normal); vEye = -p.xyz;
        gl_Position = projectionMatrix * p;
        ${pass}
      }`;
    const skip = (rule: string) => `if (size < 0.01 || length((modelViewMatrix * vec4(at, 1.0)).xyz) < close * 1.3 || ${rule}) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);`;
    const core = /* glsl */ `${depthFade} varying vec3 vTint; varying float vLight; varying vec3 vNormal2; varying vec3 vEye;
      void main() {
        vec3 n = normalize(vNormal2), eye = normalize(vEye), sun = normalize(vec3(-0.45, 0.65, 0.75));
        float lit = max(dot(n, sun), 0.0), edge = pow(1.0 - max(dot(n, eye), 0.0), 2.2);
        float shine = pow(max(dot(n, normalize(sun + eye)), 0.0), 46.0);
        vec3 c = vTint * (0.42 + 0.68 * lit) + vTint * edge * 0.35 + vec3(shine * 0.8 + pow(lit, 6.0) * 0.12);
        gl_FragColor = vec4(c * vLight * fade(length(vEye)), 1.0);
        gl_FragColor.a = vLight;
      }`;
    // Bright nodes are solid. Faded ones only add their light, so they never hide what is behind them.
    const solid = shape(new SphereGeometry(1, 32, 20)), faint = shape(new SphereGeometry(1, 16, 10)), halo = shape(new SphereGeometry(1, 28, 18));
    const solidM = material({ transparent: false, vertexShader: ball(1, skip('light < 0.5')), fragmentShader: core }, { near, far, close });
    const faintM = material({ depthWrite: false, blending: AdditiveBlending, vertexShader: ball(1, skip('light >= 0.5')), fragmentShader: core }, { near, far, close });
    const haloM = material({
      depthWrite: false, blending: AdditiveBlending, vertexShader: ball(haloScale, skip('false')),
      fragmentShader: /* glsl */ `${depthFade} varying vec3 vTint; varying float vLight; varying vec3 vNormal2; varying vec3 vEye;
        void main() {
          float face = max(dot(normalize(vNormal2), normalize(vEye)), 0.0);
          float glow = 0.12 + 0.12 * pow(face, 3.0) + 0.42 * pow(1.0 - face, 3.0);
          gl_FragColor = vec4(mix(vTint, vec3(1.0), 0.06), glow * vLight * fade(length(vEye)));
        }`,
    }, { near, far, close });
    const ring = shape(new RingGeometry(0.86, 1, 72, 1));
    const ringM = material({
      depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
      vertexShader: /* glsl */ `${instance} attribute vec2 tilt; attribute float dash; attribute float turn; uniform float spin;
        varying float vDash; varying float vAngle; varying float vAcross;
        void main() {
          float cx = cos(tilt.x), sx = sin(tilt.x), cz = cos(tilt.y), sz = sin(tilt.y);
          vec3 p = position; p = vec3(p.x, p.y * cx, p.y * sx); p = vec3(p.x * cz - p.y * sz, p.x * sz + p.y * cz, p.z);
          vec4 q = modelViewMatrix * vec4(at + p * size * ${ringScale.toFixed(2)}, 1.0);
          vTint = tint; vLight = light; vNormal2 = normal; vEye = -q.xyz; vDash = dash;
          vAngle = atan(position.y, position.x) + turn * spin; vAcross = length(position.xy);
          gl_Position = projectionMatrix * q;
          ${skip('false')}
        }`,
      fragmentShader: /* glsl */ `${depthFade} varying vec3 vTint; varying float vLight; varying vec3 vEye; varying float vDash; varying float vAngle; varying float vAcross;
        void main() {
          if (vDash > 0.5 && fract(vAngle * 1.90986) > 0.55) discard;
          float across = smoothstep(0.86, 0.9, vAcross) * (1.0 - smoothstep(0.96, 1.0, vAcross));
          float sweep = 0.62 + 0.38 * cos(vAngle);
          gl_FragColor = vec4(mix(vTint, vec3(1.0), 0.28), across * sweep * 0.85 * vLight * fade(length(vEye)));
        }`,
    }, { near, far, close, spin });
    this.keep(new Mesh(solid, solidM), solid, solidM);
    this.addLinks(index);
    this.keep(new Mesh(faint, faintM), faint, faintM);
    this.keep(new Mesh(halo, haloM), halo, haloM);
    this.keep(new Mesh(ring, ringM), ring, ringM);
  }

  /** Curved ribbons that face the reader, blending from the parent's colour to the child's (MAP-10). */
  private addLinks(index: MapIndex): void {
    this.linked = index.items.filter((i) => i.parent);
    const n = this.linked.length, points = (segments + 1) * 2;
    const a = { position: new Float32Array(n * points * 3), along: new Float32Array(n * points * 3), side: new Float32Array(n * points), tint: new Float32Array(n * points * 3), light: new Float32Array(n * points), wide: new Float32Array(n * points) };
    const triangles = new Uint16Array(n * segments * 6);
    this.linked.forEach((item, l) => {
      const from = this.position(item.parent ?? item), to = this.position(item);
      const line = sub(to, from), bend = unit(cross(unit(line), { x: steady(l) - 0.5, y: 1, z: steady(l + 9) - 0.5 }));
      const middle = add(add(from, line, 0.5), bend, length(line) * 0.16);
      const c0 = rgb(colourOf(item.parent?.level ?? 1)), c1 = rgb(colourOf(item.level));
      for (let s = 0; s <= segments; s++) {
        const t = s / segments, u = 1 - t;
        const p = add(add(add({ x: 0, y: 0, z: 0 }, from, u * u), middle, 2 * u * t), to, t * t);
        const d = add(add({ x: 0, y: 0, z: 0 }, sub(middle, from), 2 * u), sub(to, middle), 2 * t);
        for (const side of [0, 1]) {
          const v = (l * (segments + 1) + s) * 2 + side;
          a.position.set([p.x, p.y, p.z], v * 3);
          a.along.set([d.x, d.y, d.z], v * 3);
          a.tint.set(c0.map((x, i) => x + ((c1[i] ?? 0) - x) * t), v * 3);
          a.side[v] = side * 2 - 1;
        }
        if (s < segments) { const v = (l * (segments + 1) + s) * 2; triangles.set([v, v + 1, v + 2, v + 1, v + 3, v + 2], (l * segments + s) * 6); }
      }
    });
    const g = new BufferGeometry();
    for (const [name, size] of [['position', 3], ['along', 3], ['side', 1], ['tint', 3]] as const) g.setAttribute(name, new BufferAttribute(a[name], size));
    this.linkLight = new BufferAttribute(a.light, 1).setUsage(DynamicDrawUsage);
    this.linkWide = new BufferAttribute(a.wide, 1).setUsage(DynamicDrawUsage);
    g.setAttribute('light', this.linkLight).setAttribute('wide', this.linkWide).setIndex(new BufferAttribute(triangles, 1));
    const { near, far, close, screen } = this.uniforms;
    const m = material({
      depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
      vertexShader: /* glsl */ `attribute vec3 along; attribute float side; attribute vec3 tint; attribute float light; attribute float wide; uniform vec2 screen;
        varying vec3 vTint; varying float vLight; varying float vSide; varying float vDepth;
        void main() {
          vec4 eye = modelViewMatrix * vec4(position, 1.0);
          vec4 p = projectionMatrix * eye, q = projectionMatrix * modelViewMatrix * vec4(position + normalize(along), 1.0);
          vec2 d = (q.xy / q.w - p.xy / p.w) * screen; float l = length(d);
          vec2 n = l > 0.0001 ? vec2(-d.y, d.x) / l : vec2(0.0);
          p.xy += n * side * wide / screen * 2.0 * p.w;
          vTint = tint; vLight = light; vSide = side; vDepth = length(eye.xyz);
          gl_Position = light < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : p;
        }`,
      fragmentShader: `${depthFade} varying vec3 vTint; varying float vLight; varying float vSide; varying float vDepth;
        void main() { gl_FragColor = vec4(mix(vTint, vec3(1.0), 0.18), vLight * (1.0 - vSide * vSide * 0.75) * fade(vDepth)); }`,
    }, { near, far, close, screen });
    this.keep(new Mesh(g, m), g, m);
  }

  private position(item: Item): Vec { return this.at.get(item.id) ?? { x: 0, y: 0, z: 0 }; }

  // State ---------------------------------------------------------------------------------------------------------

  show(state: MapState, { move = true, instant = false }: { move?: boolean; instant?: boolean } = {}): void {
    const tall = this.height > this.width, fresh = this.index !== state.index || this.tall !== tall;
    this.tall = tall;
    if (fresh) this.build(state.index);
    this.state = state;
    this.roleOf = rolesOf(state);
    const visible = new Set(visibleItems(state));
    this.visible = visible;
    this.aim();
    if (fresh) { this.lights.fill(0); this.sizes.set(this.goalSize); }
    if (move || fresh) {
      const to = this.wanted(state, visible);
      this.goTo(to, instant || fresh || this.o.still);
    }
    if (this.o.still || instant) { this.sizes.set(this.goalSize); this.lights.set(this.goalLight); }
    this.paint();
    this.settling = true;
    this.touched = performance.now();
    this.wake();
  }
  private visible = new Set<Item>();

  /** Brightness and size every node is heading for. */
  private aim(): void {
    const { state, index } = this;
    if (!state || !index) return;
    index.items.forEach((item, i) => {
      const role = this.roleOf(item), shown = this.visible.has(item);
      let light = state.focus ? brightness[role] : 1;
      if (this.marked) light = item.level === this.marked ? 1 : 0.16;
      if (item === this.now.hover || item.parent === this.now.hover) light = Math.max(light, 0.85);
      this.goalSize[i] = shown ? radiusOf(item.level) : 0;
      this.goalLight[i] = shown ? light : 0;
      this.spins[i] = item === state.focus ? 1 : 0;
    });
  }

  /** The camera's place for the state: the whole map, or the focused node with its surroundings. */
  private wanted(state: MapState, visible: ReadonlySet<Item>): View {
    const { focus } = state;
    const inset = this.o.inset(), w = Math.max(80, this.width - inset.left - inset.right), h = Math.max(80, this.height - inset.top - inset.bottom);
    this.shiftTo = { x: (inset.right - inset.left) / 2, y: (inset.bottom - inset.top) / 2 };
    const wide = w / this.height, high = h / this.height;
    const ball = (item: Item, weight: number): Ball => ({ at: this.position(item), radius: radiusOf(item.level) * haloScale, weight });
    if (!focus) {
      const balls = [...visible].map((i) => ball(i, i.level <= 2 ? 2.4 : 0.5));
      const from = this.position(state.index.root);
      const direction = bestDirection(balls, from, wide * 0.9, high * 0.8);
      const to = this.centred(balls, from, direction, wide * 0.94, high * 0.86);
      this.home = to;
      this.controls.maxDistance = to.distance * 1.25;
      this.controls.minDistance = 55;
      return to;
    }
    const target = this.position(focus), size = radiusOf(focus.level) * haloScale;
    const close = size / (focusShare * tangent * (this.width / this.height));
    const family = [ball(focus, 3), ...(focus.parent ? [ball(focus.parent, 2)] : []), ...focus.children.filter((c) => visible.has(c)).map((c) => ball(c, 2))];
    const others = [...visible].filter((i) => i !== focus && !focus.children.includes(i)).map((i) => ball(i, i.level <= 2 ? 1.6 : 1));
    const direction = bestDirection(family, target, wide, high, this.view().direction, others, close * 1.2);
    // Step back a little when the children would not fit, but never so far that the node stops being the subject.
    const distance = clamp(fitDistance(focus.children.length > 0 ? family.filter((_, i) => i !== 1 || !focus.parent) : family, target, direction, wide * 0.92, high * 0.78), close * 0.95, close * 1.38);
    return { target, direction, distance };
  }

  /** Moves the target so that the map sits in the middle of the frame. */
  private centred(balls: readonly Ball[], from: Vec, direction: Vec, wide: number, high: number): View {
    const { right, up } = axes(direction);
    let target = from, distance = 0;
    for (let i = 0; i < 6; i++) {
      distance = fitDistance(balls, target, direction, wide, high);
      const flat = balls.map((b) => { const d = sub(b.at, target), k = distance / Math.max(1, distance - (d.x * direction.x + d.y * direction.y + d.z * direction.z)); return { x: (d.x * right.x + d.y * right.y + d.z * right.z) * k, y: (d.x * up.x + d.y * up.y + d.z * up.z) * k, r: b.radius * k }; });
      const middle = (v: 'x' | 'y') => (Math.max(...flat.map((f) => f[v] + f.r)) + Math.min(...flat.map((f) => f[v] - f.r))) / 2;
      target = add(add(target, right, middle('x') * 0.8), up, middle('y') * 0.8);
    }
    return { target, direction, distance: fitDistance(balls, target, direction, wide, high) };
  }

  moment(m: Moment): void {
    const changed = m.hover !== this.now.hover;
    this.now = m;
    if (changed) { this.aim(); this.settling = true; }
    if (this.o.still && changed) this.lights.set(this.goalLight);
    this.wake();
  }
  /** Highlights one level of the legend, or none (MAP-17). */
  mark(level: number): void { this.marked = level; this.aim(); if (this.o.still) this.lights.set(this.goalLight); this.settling = true; this.wake(); }

  // Camera --------------------------------------------------------------------------------------------------------

  private view(): View {
    const { target: t } = this.controls, target = { x: t.x, y: t.y, z: t.z };
    const d = sub(this.camera.position, target);
    return { target, direction: unit(d), distance: length(d) };
  }
  private setView({ target, direction, distance }: View): void {
    this.controls.target.set(target.x, target.y, target.z);
    const p = add(target, direction, distance);
    this.camera.position.set(p.x, p.y, p.z);
    this.camera.lookAt(target.x, target.y, target.z);
    this.moved = performance.now();
  }
  private goTo(to: View, now: boolean): void {
    if (now) { this.flight = null; this.shift = { ...this.shiftTo }; this.setView(to); this.frame2(); return; }
    this.shiftFrom = { ...this.shift };
    this.flight = { from: this.view(), to, start: performance.now() };
    this.o.host.dataset['moving'] = 'true';
  }
  /** Any touch, wheel or key ends the flight where it is (MAP-21). */
  stop(): void { if (this.flight) { this.flight = null; this.wake(); } }
  get flying(): boolean { return this.flight !== null; }

  zoom(factor: number): void {
    const v = this.flight?.to ?? this.view();
    this.goTo({ ...v, distance: clamp(v.distance / factor, this.controls.minDistance, this.controls.maxDistance) }, this.o.still);
    if (this.flight) this.flight.start -= flightTime * 0.55;
    this.wake();
  }
  orbit(dx: number, dy: number): void {
    this.stop();
    const v = this.view(), turn = Math.atan2(v.direction.x, v.direction.z) + dx, rise = clamp(Math.asin(clamp(v.direction.y, -1, 1)) + dy, -1.3, 1.3);
    this.setView({ ...v, direction: { x: Math.sin(turn) * Math.cos(rise), y: Math.sin(rise), z: Math.cos(turn) * Math.cos(rise) } });
    this.wake();
  }
  pan(dx: number, dy: number): void {
    this.stop();
    const v = this.view(), { right, up } = axes(v.direction), unitPixel = (2 * tangent * v.distance) / this.height;
    this.setView({ ...v, target: add(add(v.target, right, -dx * unitPixel), up, dy * unitPixel) });
    this.wake();
  }
  explore(on: boolean): void {
    this.controls.enabled = on;
    // Outside exploration a finger scrolls the page, and two fingers enlarge it.
    this.canvas.style.touchAction = on ? 'none' : 'pan-x pan-y pinch-zoom';
  }
  /** A mouse can always turn the scene; a finger only while exploring. */
  allow(on: boolean): void { this.controls.enabled = on; }
  rotate(on: boolean): void { this.turning = on && !this.o.still; this.controls.autoRotate = this.turning; this.touched = performance.now(); this.wake(); }

  resize(): void {
    const { clientWidth: w, clientHeight: h } = this.o.host;
    if (w < 2 || h < 2) return;
    this.width = w; this.height = h;
    this.frame2();
    this.labels.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    this.wake();
  }
  /** Size of the picture, and the shift that keeps the subject clear of the panels. */
  private frame2(): void {
    this.renderer.setPixelRatio(this.density);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.camera.setViewOffset(this.width, this.height, this.shift.x, this.shift.y, this.width, this.height);
    this.uniforms.screen.value = [this.width, this.height];
    this.uniforms.dense.value = this.density;
  }

  // Drawing -------------------------------------------------------------------------------------------------------

  /** Asks for one frame. Nothing is drawn while nothing changes, or while the map cannot be seen (MAP-45). */
  readonly wake = (): void => {
    if (!this.frameId && !this.gone && this.seen && !document.hidden) this.frameId = requestAnimationFrame(this.draw);
  };

  private readonly draw = (time: number): void => {
    this.frameId = 0;
    if (this.gone || !this.state) return;
    const step = Math.min(100, time - this.last || 16);
    const resting = !this.flight && !this.settling && !this.turning && time - this.moved > 200;
    // With the camera at rest, the slow ring needs no more than 30 frames per second.
    if (resting && step < 30 && !this.now.hold) { this.frameId = requestAnimationFrame(this.draw); return; }
    this.last = time;
    if (this.flight) {
      const t = (time - this.flight.start) / flightTime, k = clamp(t, 0, 1);
      this.setView(between(this.flight.from, this.flight.to, k));
      const s = k * k * (3 - 2 * k);
      this.shift = { x: this.shiftFrom.x + (this.shiftTo.x - this.shiftFrom.x) * s, y: this.shiftFrom.y + (this.shiftTo.y - this.shiftFrom.y) * s };
      this.camera.setViewOffset(this.width, this.height, this.shift.x, this.shift.y, this.width, this.height);
      if (t >= 1) this.flight = null;
    } else if (this.turning) this.controls.update(step / 1000);
    if (this.settling) this.settle(step);
    if (!this.o.still && this.state.focus) this.uniforms.spin.value += step * 0.0006;
    const { distance } = this.view(), reach = Math.max(120, this.home.distance * 0.42);
    this.uniforms.near.value = distance - reach * 0.35;
    this.uniforms.far.value = distance + reach * 1.5;
    this.uniforms.close.value = distance * 0.16;
    this.camera.near = Math.max(1, distance * 0.02);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
    this.renderer.render(this.scene, this.camera);
    this.frames++;
    this.annotate();
    this.pace(step);
    const { dataset } = this.o.host;
    dataset['frames'] = String(this.frames);
    dataset['memory'] = `${this.renderer.info.memory.geometries} ${this.renderer.info.memory.textures}`;
    dataset['moving'] = String(this.flight !== null || this.settling);
    // The ring of the focused node stops after a minute without use, to spare the battery.
    const idle = !this.o.still && (this.turning || this.state.focus !== null) && time - this.touched < 60_000;
    if (this.flight || this.settling || this.now.hold || idle) this.wake();
  };

  private settle(step: number): void {
    const k = 1 - Math.exp(-step / 130);
    let busy = false;
    for (let i = 0; i < this.lights.length; i++) {
      const a = (this.goalLight[i] ?? 0) - (this.lights[i] ?? 0), b = (this.goalSize[i] ?? 0) - (this.sizes[i] ?? 0);
      const done = Math.abs(a) < 0.004 && Math.abs(b) < 0.02;
      this.lights[i] = done ? this.goalLight[i] ?? 0 : (this.lights[i] ?? 0) + a * k;
      this.sizes[i] = done ? this.goalSize[i] ?? 0 : (this.sizes[i] ?? 0) + b * k;
      if (!done) busy = true;
    }
    this.settling = busy;
    this.paint();
  }
  private paint(): void {
    for (const a of this.changing) a.needsUpdate = true;
    if (!this.linkLight || !this.linkWide) return;
    const points = (segments + 1) * 2;
    this.linked.forEach((item, l) => {
      const parent = item.parent ?? item;
      const role = this.roleOf(item), path = role === 'focus' || (role === 'ancestor' && item.level > 1);
      // The path from the root to the focused node is brighter and wider.
      const light = Math.min(this.lights[item.index] ?? 0, Math.max(this.lights[parent.index] ?? 0, 0.12)) * (path ? 1 : this.state?.focus ? 0.7 : 0.62);
      this.linkLight?.array.fill(light, l * points, (l + 1) * points);
      this.linkWide?.array.fill(path ? 1.9 : 1.05, l * points, (l + 1) * points);
    });
    this.linkLight.needsUpdate = true;
    this.linkWide.needsUpdate = true;
  }

  /** Works out where every node is on screen, then places the labels. */
  private annotate(): void {
    const { state } = this;
    if (!state) return;
    const { right, up } = axes(this.view().direction), eye = this.camera.position, { direction } = this.view();
    const scale = this.height / (2 * tangent), spots: Spot[] = [], close = this.view().distance < this.home.distance * 0.7;
    this.on.clear();
    for (const item of this.visible) {
      const d = sub(this.position(item), eye), depth = -(d.x * direction.x + d.y * direction.y + d.z * direction.z);
      if (depth < 2) continue;
      const k = scale / depth;
      const x = this.width / 2 - this.shift.x + (d.x * right.x + d.y * right.y + d.z * right.z) * k, y = this.height / 2 - this.shift.y - (d.x * up.x + d.y * up.y + d.z * up.z) * k;
      const r = radiusOf(item.level) * haloScale * k;
      if (x < -r || y < -r || x > this.width + r || y > this.height + r) continue;
      this.on.set(item.id, { x, y, r, depth, weight: item.level <= 2 ? 3 : 1 });
      const role = this.roleOf(item), { hover } = this.now;
      const near = hover !== null && item.parent === hover;
      const wanted = item === hover || near || (state.focus ? role !== 'other' : item.level <= 2) || (this.marked > 0 && item.level === this.marked) || (!state.focus && close);
      if (wanted) spots.push({ item, x, y, r, depth, role, hovered: item === hover, near, light: Math.max(0.55, Math.min(1, (this.lights[item.index] ?? 1) + 0.25)) });
    }
    this.labels.update(spots, this.on, this.width, this.height, this.o.inset());
    const held = this.now.hold;
    this.labels.holding(held ? this.on.get(held.item.id) ?? null : null, held?.share ?? 0);
  }

  /** Lowers the detail when frames take too long (MAP-44). */
  private pace(step: number): void {
    if (!this.flight && !this.settling) { this.slow = 0; return; }
    this.slow = step > 30 ? this.slow + 1 : Math.max(0, this.slow - 1);
    if (this.slow < 14 || this.density <= 1) return;
    this.density = Math.max(1, this.density - 0.5);
    this.slow = 0;
    if (this.sky && this.density <= 1) this.sky.object.visible = false;
    this.frame2();
  }

  pick(x: number, y: number, reach: number): Item | null {
    const label = this.labels.at(x, y);
    if (label) return label;
    let best: Item | null = null, front = Infinity;
    for (const item of this.visible) {
      const s = this.on.get(item.id);
      if (!s || (this.lights[item.index] ?? 0) < 0.05) continue;
      if (Math.hypot(s.x - x, s.y - y) <= Math.max(s.r * 0.85, reach) && s.depth < front) { best = item; front = s.depth; }
    }
    return best;
  }
  /** For tests: where a node is on screen. */
  spot(id: string): { x: number; y: number; r: number } | undefined { return this.on.get(id); }

  dispose(): void {
    this.gone = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.waiting);
    this.watch.disconnect();
    document.removeEventListener('visibilitychange', this.wake);
    this.controls.dispose();
    this.clear();
    this.sky?.free();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.canvas.remove();
    this.labels.svg.remove();
  }
}
