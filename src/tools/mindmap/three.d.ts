/**
 * The few parts of three that scene3d.ts uses, described by hand. The published type package would add
 * several more packages to the project for the same result.
 */
declare module 'three' {
  export class Vector2 { constructor(x?: number, y?: number); set(x: number, y: number): this }
  export class Vector3 { x: number; y: number; z: number; constructor(x?: number, y?: number, z?: number); set(x: number, y: number, z: number): this; project(camera: PerspectiveCamera): this }
  export class Object3D { visible: boolean; frustumCulled: boolean; renderOrder: number; add(...o: Object3D[]): this; remove(...o: Object3D[]): this; updateMatrixWorld(force?: boolean): void }
  export class Scene extends Object3D {}
  export class PerspectiveCamera extends Object3D {
    constructor(fov: number, aspect: number, near: number, far: number);
    position: Vector3; aspect: number; near: number; far: number;
    lookAt(x: number, y: number, z: number): void;
    updateProjectionMatrix(): void;
    setViewOffset(fullWidth: number, fullHeight: number, x: number, y: number, width: number, height: number): void;
  }
  export class BufferAttribute { constructor(array: Float32Array | Uint16Array, itemSize: number); needsUpdate: boolean; array: Float32Array; setUsage(usage: number): this }
  export class InstancedBufferAttribute extends BufferAttribute {}
  export class BufferGeometry { attributes: Record<string, BufferAttribute>; index: BufferAttribute | null; setAttribute(name: string, a: BufferAttribute): this; setIndex(i: BufferAttribute | null): this; dispose(): void }
  export class InstancedBufferGeometry extends BufferGeometry { instanceCount: number }
  export class SphereGeometry extends BufferGeometry { constructor(radius: number, width: number, height: number) }
  export class RingGeometry extends BufferGeometry { constructor(inner: number, outer: number, segments: number, rings: number) }
  export interface ShaderOptions {
    uniforms: Record<string, { value: unknown }>; vertexShader: string; fragmentShader: string;
    transparent?: boolean; depthWrite?: boolean; depthTest?: boolean; blending?: number; side?: number;
  }
  export class ShaderMaterial { constructor(o: ShaderOptions); uniforms: Record<string, { value: unknown }>; dispose(): void }
  export class Mesh extends Object3D { constructor(g: BufferGeometry, m: ShaderMaterial) }
  export class Points extends Object3D { constructor(g: BufferGeometry, m: ShaderMaterial) }
  export class WebGLRenderer {
    constructor(o: { canvas: HTMLCanvasElement; antialias?: boolean; alpha?: boolean; powerPreference?: string; stencil?: boolean });
    info: { memory: { geometries: number; textures: number }; render: { calls: number } };
    setPixelRatio(n: number): void; setSize(w: number, h: number, updateStyle?: boolean): void; setClearColor(c: number, a?: number): void;
    render(s: Scene, c: PerspectiveCamera): void; dispose(): void; forceContextLoss(): void;
  }
  export const AdditiveBlending: number;
  export const DoubleSide: number;
  export const DynamicDrawUsage: number;
}
declare module 'three/examples/jsm/controls/OrbitControls.js' {
  import type { PerspectiveCamera, Vector3 } from 'three';
  export class OrbitControls {
    constructor(camera: PerspectiveCamera, element: HTMLElement);
    enabled: boolean; target: Vector3; minDistance: number; maxDistance: number; enableDamping: boolean; autoRotate: boolean; autoRotateSpeed: number;
    minPolarAngle: number; maxPolarAngle: number; rotateSpeed: number; zoomSpeed: number;
    update(delta?: number): boolean; dispose(): void;
    addEventListener(type: 'change' | 'start' | 'end', listener: () => void): void;
  }
}
