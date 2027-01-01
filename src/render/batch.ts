import * as THREE from 'three';

const WHITE = new THREE.Color(1, 1, 1);

/** Many copies of one model, each with its own place, colour and light. */
export class Batch {
  readonly mesh: THREE.InstancedMesh;
  private lit: THREE.InstancedBufferAttribute;
  n = 0;

  constructor(private readonly src: THREE.BufferGeometry, private cap: number, private readonly mat: THREE.Material, private readonly parent: THREE.Object3D) {
    this.lit = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    this.mesh = this.make();
  }

  private make(): THREE.InstancedMesh {
    const g = new THREE.BufferGeometry();
    for (const name of ['position', 'normal', 'color', 'surf']) g.setAttribute(name, this.src.getAttribute(name));
    this.lit.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iLit', this.lit);
    const m = new THREE.InstancedMesh(g, this.mat, this.cap);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    m.count = 0;
    for (let i = 0; i < this.cap; i++) m.setColorAt(i, WHITE);
    this.parent.add(m);
    return m;
  }

  begin(): void {
    this.n = 0;
  }

  /** Room for `n` copies: the batch is made again, bigger, if it has to be. */
  reserve(n: number): void {
    if (n <= this.cap) return;
    this.parent.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.mesh.dispose();
    this.cap = Math.max(n, this.cap * 2);
    this.lit = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * 3), 3);
    (this as { mesh: THREE.InstancedMesh }).mesh = this.make();
  }

  /** Twice as large, with what is in it: there is never somebody drawn without his legs for want of room. */
  private grow(): void {
    const was = this.mesh, lit = this.lit;
    this.reserve(this.cap * 2);
    (this.mesh.instanceMatrix.array as Float32Array).set(was.instanceMatrix.array as Float32Array);
    if (was.instanceColor && this.mesh.instanceColor) (this.mesh.instanceColor.array as Float32Array).set(was.instanceColor.array as Float32Array);
    (this.lit.array as Float32Array).set(lit.array as Float32Array);
  }

  add(m: THREE.Matrix4, sky: number, warm: number, cold: number, colour: THREE.Color = WHITE): void {
    if (this.n >= this.cap) this.grow();
    const i = this.n++;
    this.mesh.setMatrixAt(i, m);
    this.mesh.setColorAt(i, colour);
    this.lit.setXYZ(i, sky, warm, cold);
  }

  end(): void {
    this.mesh.count = this.n;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.lit.needsUpdate = true;
  }
}
