import * as THREE from 'three';
import { propLib } from './art/props';
import { OrbitRig } from './render/camera';
import { Stage } from './render/stage';
import { TerrainView } from './render/terrainView';
import { World } from './sim/world';
import { Input } from './ui/input';

const canvas = document.getElementById('view') as HTMLCanvasElement;
canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:block';
document.body.style.margin = '0';
const stage = new Stage(canvas, 'medium');
const world = new World(7);
const view = new TerrainView(world, propLib(), true);
stage.scene.add(view.group);
view.flush();
const input = new Input(canvas);
const orbit = new OrbitRig();
let last = performance.now();
const q = new URLSearchParams(location.search);
if (q.has('yaw')) orbit.yaw = Number(q.get('yaw'));
if (q.has('pitch')) orbit.pitch = Number(q.get('pitch'));
if (q.has('dist')) orbit.jump(Number(q.get('x') ?? 128), 1040, Number(q.get('z') ?? 150), Number(q.get('dist')));
if (q.has('day')) stage.dayPhase = Number(q.get('day'));
function frame(now: number): void {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  orbit.update(dt, input, world, null, true);
  orbit.apply(stage.camera, world, null);
  view.update(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z, 5);
  stage.frame(now / 1000, dt, 1, null, false);
  stage.render();
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.addEventListener('resize', () => stage.resize());
(window as unknown as Record<string, unknown>).dbg = { stage, world, view, orbit, THREE };
