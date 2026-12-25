// What is written on the screen: the stores, the tools, what to do next, and who is at the gate.
import './hud.css';
import type { Quality } from '../render/stage';
import { RES_NAME, R_COAL, R_COUNT, R_GOLD, R_IRON, R_ORE, R_STONE } from '../sim/blocks';
import { DWARF, GROUND, PIECES } from '../sim/config';
import type { Game } from '../sim/game';
import { TOOLS, type Marker, type ToolId } from './marker';

/** What the screen needs to know of the rest, and may ask of it. */
export interface HudLink {
  game: Game;
  marker: Marker;
  mode: 'orbit' | 'king';
  cut: number | null;
  speed: number;
  quality: Quality;
  sound: boolean;
  lamp: boolean;
  locked: boolean;
  /** The mouse may be taken hold of, to turn the king's head with. */
  canLock: boolean;
  /** The camera has been inside at least once. */
  seenInside: boolean;
  fps: number;
  setSpeed(n: number): void;
  toggleCamera(): void;
  toggleGate(): void;
  setCut(level: number | null): void;
  setQuality(q: Quality): void;
  setSound(on: boolean): void;
  setLamp(on: boolean): void;
  save(): void;
  newGame(): void;
  press(): void;
}

const RES_COLOUR = ['#9a958b', '#1c1d22', '#8a4a2c', '#7b8390', '#f6b21a'];
const ORDER = [R_STONE, R_COAL, R_ORE, R_IRON, R_GOLD];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/** Writes to an element only when what it says has changed. */
class Text {
  private last = '';
  constructor(private readonly e: HTMLElement, private readonly html = false) {}
  set(s: string): void {
    if (s === this.last) return;
    this.last = s;
    if (this.html) this.e.innerHTML = s;
    else this.e.textContent = s;
  }
}

const KEYS_HELP = `
<b>Out of doors</b> — <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move · <kbd>Q</kbd><kbd>E</kbd> or right-drag turn and look up · wheel zoom · bring the camera up close to the gate to go in<br>
<b>Under the mountain</b> — you are the king: the mouse turns his head (click the view; <kbd>Esc</kbd> frees the mouse) · <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk · <kbd>Shift</kbd> run · walk out of the gate to leave · <kbd>L</kbd> lantern<br>
<b>Marking</b> — <kbd>1</kbd>…<kbd>0</kbd> pick a tool · drag, let go, then <b>scroll</b> or <kbd>↑</kbd><kbd>↓</kbd> for depth, and click · right-click or <kbd>Esc</kbd> takes it back<br>
<kbd>G</kbd> shut or open the gate · <kbd>X</kbd> cut the mountain open to plan in · <kbd>Tab</kbd> king or camera · <kbd>P</kbd> pause · <kbd>-</kbd><kbd>=</kbd> speed`;

export class Hud {
  private readonly res: Text[] = [];
  private readonly folkN: Text;
  private readonly depth: Text;
  private readonly camBtn: HTMLButtonElement;
  private readonly camText: Text;
  private readonly gateBtn: HTMLButtonElement;
  private readonly gateText: Text;
  private readonly look: HTMLElement;
  private readonly cutBox: HTMLElement;
  private readonly cutText: Text;
  private readonly speedBtns: HTMLButtonElement[] = [];
  private readonly toolBtns = new Map<ToolId, HTMLButtonElement>();
  private readonly hint: Text;
  private readonly guide: HTMLElement;
  private readonly guideText: Text;
  private readonly warn: HTMLElement;
  private readonly warnText: Text;
  private readonly label: HTMLElement;
  private readonly labelBig: Text;
  private readonly labelSmall: Text;
  private readonly toasts: HTMLElement;
  private readonly knock: HTMLElement;
  private readonly knockText: Text;
  private readonly knockBar: HTMLElement;
  private readonly cross: HTMLElement;
  private readonly menu: HTMLElement;
  private readonly folk: HTMLElement;
  private readonly folkList: Text;
  private readonly fps: Text;
  private readonly qBtns = new Map<Quality, HTMLButtonElement>();
  private readonly soundBtn: HTMLButtonElement;
  private readonly lampBtn: HTMLButtonElement;
  private title: HTMLElement | null = null;
  private slow = 0;
  private lastTool: ToolId | null = null;

  constructor(private readonly root: HTMLElement, private readonly link: HudLink) {
    const top = el('div');
    top.id = 'top';
    const right = el('div');
    right.id = 'topr';

    const stores = el('div', 'p');
    for (const k of ORDER) {
      const r = el('span', 'res');
      const sw = el('i');
      sw.style.background = RES_COLOUR[k];
      const n = el('b', '', '0');
      r.title = RES_NAME[k];
      r.append(sw, n, el('span', '', k === R_ORE ? 'ore' : RES_NAME[k].toLowerCase()));
      stores.append(r);
      this.res[k] = new Text(n);
    }
    top.append(stores);

    const folkBox = el('div', 'p stat');
    const folkBtn = el('button', '', '');
    this.folkN = new Text(folkBtn);
    folkBtn.title = 'Who is doing what';
    folkBtn.onclick = () => {
      link.press();
      this.folk.classList.toggle('hide');
      this.menu.classList.add('hide');
    };
    const depth = el('span');
    this.depth = new Text(depth, true);
    folkBox.append(folkBtn, depth);
    top.append(folkBox);

    const speed = el('div', 'p');
    for (const [n, text, tip] of [
      [0, '❚❚', 'Pause (P)'],
      [1, '1×', 'Plain speed'],
      [2, '2×', 'Twice as fast'],
      [4, '4×', 'Four times as fast'],
    ] as const) {
      const b = el('button', '', text);
      b.title = tip;
      b.onclick = () => {
        link.press();
        link.setSpeed(n);
      };
      b.dataset.n = String(n);
      this.speedBtns.push(b);
      speed.append(b);
    }
    right.append(speed);

    const view = el('div', 'p');
    this.camBtn = el('button');
    this.camText = new Text(this.camBtn, true);
    this.camBtn.onclick = () => {
      link.press();
      link.toggleCamera();
    };
    this.cutBox = el('span');
    const cutBtn = el('button');
    this.cutText = new Text(cutBtn, true);
    cutBtn.title = 'Cut the mountain open at a level, to look in from above (X)';
    cutBtn.onclick = () => {
      link.press();
      link.setCut(link.cut === null ? this.defaultCut() : null);
    };
    const up = el('button', '', '▲'), down = el('button', '', '▼');
    up.title = 'Cut one level higher (PgUp)';
    down.title = 'Cut one level lower (PgDn)';
    up.onclick = (e) => link.setCut((link.cut ?? this.defaultCut()) + (e.shiftKey ? 10 : 1));
    down.onclick = (e) => link.setCut((link.cut ?? this.defaultCut()) - (e.shiftKey ? 10 : 1));
    this.cutBox.append(cutBtn, up, down);
    this.cutBox.style.display = 'inline-flex';
    this.cutBox.style.gap = '4px';
    const menuBtn = el('button', '', '☰');
    menuBtn.title = 'Settings and help';
    menuBtn.onclick = () => {
      link.press();
      this.menu.classList.toggle('hide');
      this.folk.classList.add('hide');
    };
    this.gateBtn = el('button');
    this.gateText = new Text(this.gateBtn, true);
    this.gateBtn.title = 'Shut the gate, or open it (G). The dwarfs push through it either way; daylight and the king do not.';
    this.gateBtn.onclick = () => {
      link.press();
      link.toggleGate();
    };
    view.append(this.camBtn, this.gateBtn, this.cutBox, menuBtn);
    right.append(view);
    root.append(top, right);

    // The tools.
    const tools = el('div', 'p');
    tools.id = 'tools';
    for (const t of TOOLS) {
      const b = el('button');
      const cost = t.piece ? PIECES[t.piece].cost.map(([k, n]) => `${n} ${RES_NAME[k].toLowerCase()}`).join(' · ') : '';
      b.append(el('kbd', '', t.key), el('span', '', t.name));
      if (cost) b.append(el('small', '', cost));
      b.title = t.hint;
      b.onclick = () => {
        link.press();
        link.marker.setTool(t.id);
      };
      this.toolBtns.set(t.id, b);
      tools.append(b);
    }
    const hint = el('div', 'hint');
    this.hint = new Text(hint);
    tools.append(hint);
    root.append(tools);

    this.guide = el('div', 'p');
    this.guide.id = 'guide';
    this.guideText = new Text(this.guide, true);
    this.warn = el('div', 'p hide');
    this.warn.id = 'warn';
    this.warnText = new Text(this.warn);
    this.label = el('div', 'p hide');
    this.label.id = 'label';
    const big = el('div', 'big'), small = el('div', 'small');
    this.labelBig = new Text(big);
    this.labelSmall = new Text(small);
    this.label.append(big, small);
    this.toasts = el('div');
    this.toasts.id = 'toasts';
    root.append(this.guide, this.warn, this.label, this.toasts);

    // Someone at the gate.
    this.knock = el('div', 'p hide');
    this.knock.id = 'knock';
    const kp = el('p');
    this.knockText = new Text(kp, true);
    const row = el('div', 'row');
    const yes = el('button', 'on', 'Open the gate'), no = el('button', '', 'Turn away');
    yes.onclick = () => {
      link.press();
      link.game.answer(true);
    };
    no.onclick = () => {
      link.press();
      link.game.answer(false);
    };
    row.append(yes, no);
    const bar = el('div', 'bar');
    this.knockBar = el('i');
    bar.append(this.knockBar);
    this.knock.append(el('h3', '', 'A knock at the gate'), kp, row, bar);
    root.append(this.knock);

    this.cross = el('div', 'hide');
    this.cross.id = 'cross';
    this.look = el('div', 'p hide', 'Click the view to look round with the mouse');
    this.look.id = 'look';
    root.append(this.cross, this.look);

    // Settings and help.
    this.menu = el('div', 'p hide');
    this.menu.id = 'menu';
    this.menu.append(el('h4', '', 'Picture'));
    const qrow = el('div', 'row');
    for (const q of ['low', 'medium', 'high'] as const) {
      const b = el('button', '', q[0].toUpperCase() + q.slice(1));
      b.onclick = () => {
        link.press();
        link.setQuality(q);
      };
      this.qBtns.set(q, b);
      qrow.append(b);
    }
    const fps = el('p');
    this.fps = new Text(fps);
    this.menu.append(qrow, el('p', '', 'Low is meant for a laptop without a graphics card of its own.'), fps);
    this.menu.append(el('h4', '', 'Sound and light'));
    const srow = el('div', 'row');
    this.soundBtn = el('button');
    this.soundBtn.onclick = () => link.setSound(!link.sound);
    this.lampBtn = el('button');
    this.lampBtn.title = 'The lantern you carry under the mountain (L)';
    this.lampBtn.onclick = () => link.setLamp(!link.lamp);
    srow.append(this.soundBtn, this.lampBtn);
    this.menu.append(srow);
    this.menu.append(el('h4', '', 'Game'));
    const grow = el('div', 'row');
    const save = el('button', '', 'Save now'), fresh = el('button', '', 'New game');
    save.onclick = () => {
      link.press();
      link.save();
    };
    fresh.onclick = () => {
      if (window.confirm('Leave this mountain and start a new one? The saved game is replaced.')) link.newGame();
    };
    grow.append(save, fresh);
    this.menu.append(grow, el('p', '', 'The game is kept in this browser, and saved by itself every minute.'));
    this.menu.append(el('h4', '', 'Keys'));
    const keys = el('p');
    keys.innerHTML = KEYS_HELP;
    this.menu.append(keys);
    root.append(this.menu);

    this.folk = el('div', 'p hide');
    this.folk.id = 'folk';
    const list = el('div');
    this.folkList = new Text(list, true);
    this.folk.append(el('h4', '', 'The dwarfs'), list);
    root.append(this.folk);
  }

  private defaultCut(): number {
    // Where there is something to see: a little above the floor the gate is on, or the deepest digging.
    return GROUND + 3;
  }

  /** Say something that goes away again by itself. */
  toast(text: string, kind: '' | 'good' | 'bad' = '', seconds = 6): void {
    const t = el('div', 'p toast ' + kind, text);
    this.toasts.prepend(t);
    while (this.toasts.children.length > 5) this.toasts.lastChild?.remove();
    window.setTimeout(() => t.classList.add('out'), seconds * 1000);
    window.setTimeout(() => t.remove(), seconds * 1000 + 700);
  }

  /** The first screen. `when` is when a game was last saved, if one was; `stale`: there is one from an older version, that cannot be read. */
  showTitle(when: number | null, stale: boolean, onBegin: (resume: boolean) => void): void {
    this.title?.remove();
    const t = (this.title = el('div'));
    t.id = 'title';
    const card = el('div', 'card');
    card.append(el('h1', '', 'Dragon-sickness'), el('div', 'sub', 'dig deep · build under the mountain'));
    card.append(el('p', '', 'Five dwarfs, a fire, and a gate with nothing behind it but rock.'));
    card.append(el('p', '', 'Mark out a tunnel and they will cut it. Leave pillars, or the roof comes down. Ten cells in, you go under the mountain yourself: as their king, on your own feet.'));
    if (stale && when === null) card.append(el('p', 'small', 'The game saved here is from an earlier version and cannot be read: the mountain itself has changed. This begins a new one.'));
    const row = el('div', 'row');
    if (when !== null) {
      const cont = el('button', 'on', 'Go on');
      cont.title = 'Saved ' + new Date(when).toLocaleString();
      cont.onclick = () => this.closeTitle(() => onBegin(true));
      row.append(cont);
    }
    const fresh = el('button', when === null ? 'on' : '', when === null ? 'Begin' : 'New mountain');
    fresh.onclick = () => {
      if (when !== null && !window.confirm('Start a new mountain? The saved game is replaced once the new one is saved.')) return;
      this.closeTitle(() => onBegin(false));
    };
    row.append(fresh);
    card.append(row);
    const keys = el('div', 'keys');
    keys.innerHTML = KEYS_HELP;
    card.append(keys);
    t.append(card);
    this.root.append(t);
  }

  private closeTitle(then: () => void): void {
    this.title?.remove();
    this.title = null;
    then();
  }

  get titleOpen(): boolean {
    return this.title !== null;
  }

  /** What to do next, for someone who has not played before. Empty once they know. */
  private nextStep(g: Game): string {
    const l = this.link;
    if (g.dug === 0 && g.world.dig.total === 0) return 'Pick <em>Dig</em> <kbd>1</kbd>, then drag across the rock inside the gate. Let go, <em>scroll</em> (or press <kbd>↑</kbd>) for depth, and click.';
    if (!g.unlocked) return `The dwarfs are cutting. <em>${Math.min(10, g.reach)} of 10</em> cells in — then you can go inside.`;
    if (!l.seenInside) return 'The way in is open. Bring the camera up close to the gate, or press <kbd>Tab</kbd>: you go in as the king.';
    if (l.mode === 'king' && g.time < 400 && g.builds.size === 0 && g.lights.size === 0) return 'You are the king. Mark work as before; <em>walk out of the gate</em> to look from outside again.';
    if (g.lights.size === 0 && g.builds.size === 0) return 'It is dark in there. A <em>Torch</em> <kbd>6</kbd> costs 1 iron and 1 coal.';
    if (g.piles.size <= 9) return 'Mark a <em>Stockpile</em> <kbd>8</kbd> on a floor inside, so that less is carried out to the fire.';
    if (g.furnaces.size === 0 && g.total[R_ORE] > 0) return 'There is ore in the stores. A <em>Furnace</em> <kbd>5</kbd> makes iron of ore and coal.';
    return '';
  }

  /** Once a frame. */
  update(dt: number): void {
    const l = this.link, g = l.game, m = l.marker;
    // What follows the cursor is written every frame; the rest a few times a second.
    const big = m.label, small = m.tool === 'none' || m.phase === 0 ? m.describe() : m.phase === 2 ? 'Scroll, or press ↑ ↓, for depth · click to mark · right-click to take it back' : '';
    this.labelBig.set(big);
    this.labelSmall.set(small);
    this.label.classList.toggle('hide', !big && !small);
    this.cross.classList.toggle('hide', !l.locked);
    this.look.classList.toggle('hide', !(l.mode === 'king' && !l.locked && l.canLock && !this.titleOpen));
    if (m.tool !== this.lastTool) {
      this.lastTool = m.tool;
      for (const [id, b] of this.toolBtns) b.classList.toggle('on', id === m.tool);
      this.hint.set(TOOLS.find((t) => t.id === m.tool)?.hint ?? 'Pick a tool, or press its number.');
    }
    if (g.knocking) this.knockBar.style.width = `${Math.max(0, (g.knockTime / DWARF.knockWait) * 100)}%`;

    this.slow -= dt;
    if (this.slow > 0) return;
    this.slow = 0.2;
    for (let k = 0; k < R_COUNT; k++) this.res[k].set(String(g.total[k]));
    this.folkN.set(`${g.dwarfs.length} / ${DWARF.max} dwarfs`);
    this.depth.set(`<span>deepest</span><b>${g.deepest}</b>`);
    for (const b of this.speedBtns) b.classList.toggle('on', Number(b.dataset.n) === l.speed);
    this.camBtn.disabled = !g.unlocked;
    this.camText.set(!g.unlocked ? `🔒 Go inside · ${Math.min(10, g.reach)}/10` : l.mode === 'orbit' ? 'Be the king <kbd>Tab</kbd>' : 'Camera <kbd>Tab</kbd>');
    this.camBtn.title = g.unlocked ? 'Change between the camera and the king, wherever he stands (Tab)' : 'Opens when the dwarfs have dug ten cells into the mountain';
    this.gateText.set(g.gateShut ? 'Open the gate <kbd>G</kbd>' : 'Shut the gate <kbd>G</kbd>');
    this.cutBox.style.display = l.mode === 'orbit' ? 'inline-flex' : 'none';
    const cut = l.cut;
    this.cutText.set(cut === null ? 'Cut open <kbd>X</kbd>' : `Cut at ${cut - 1 - GROUND >= 0 ? '+' : '−'}${Math.abs(cut - 1 - GROUND)}`);
    const step = this.nextStep(g);
    this.guideText.set(step);
    this.guide.classList.toggle('hide', !step || this.titleOpen);
    const stuck = g.stuck;
    this.warn.classList.toggle('hide', stuck === 0);
    if (stuck > 0) this.warnText.set(`The stockpiles are full: ${stuck} ${stuck === 1 ? 'dwarf stands' : 'dwarfs stand'} about with a full pack. Mark out more stockpile (8).`);
    this.knock.classList.toggle('hide', !g.knocking);
    if (g.knocking && g.visitor) this.knockText.set(`<b>${g.visitor.name}</b> has come up the road and asks to join you.`);
    for (const [q, b] of this.qBtns) b.classList.toggle('on', q === l.quality);
    this.soundBtn.textContent = l.sound ? 'Sound: on' : 'Sound: off';
    this.lampBtn.textContent = l.lamp ? 'Your lantern: lit' : 'Your lantern: out';
    if (!this.menu.classList.contains('hide')) this.fps.set(`${Math.round(l.fps)} frames a second`);
    if (!this.folk.classList.contains('hide')) {
      this.folkList.set(g.dwarfs.map((d) => `<div><b>${d.name}</b><span>${g.describe(d)}${d.load > 0 ? ' · carrying ' + d.load : ''}</span></div>`).join(''));
    }
  }
}
