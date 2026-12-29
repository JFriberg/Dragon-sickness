// What is written on the screen: the stores, the tools, what to do next, who is at the gate, and what the
// dwarfs say to their king.
import './hud.css';
import type { Quality } from '../render/stage';
import { FINE, RES_NAME, R_ARMOUR, R_COAL, R_COUNT, R_GOLD, R_GOLD_ORE, R_IRON, R_LADDER, R_LANTERN, R_NUGGET, R_ORE, R_ROCK, R_SHIELD, R_SPEAR, R_STONE, R_TORCH, R_WOOD } from '../sim/blocks';
import { ARMS, DAY, DWARF, FURNACE_CFG, GATE, GATES, GROUND, RECIPES, SMELT, STRUCTS, TRADES, TRADE_NAME, pieceCost } from '../sim/config';
import type { Game, Struct, Trader } from '../sim/game';
import { GROUP_ICON, ICON, RES_ICON, TOOL_ICON } from './icons';
import { GROUPS, type Marker, type ToolDef, type ToolId } from './marker';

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
  /** How far the mouse turns the camera, and how much the wheel counts for: 1 is as the game was made. */
  sens: number;
  scroll: number;
  /** Which button of the mouse (0 left, 1 middle, 2 right) marks and clicks, which drags the ground, which turns the camera. */
  buttons: number[];
  /** How loud the music is, and everything else: nought to one. */
  music: number;
  volume: number;
  locked: boolean;
  /** The mouse may be taken hold of, to turn the king's head with. */
  canLock: boolean;
  /** The camera has been inside at least once. */
  seenInside: boolean;
  fps: number;
  setSpeed(n: number): void;
  toggleCamera(): void;
  toggleGate(): void;
  toggleKeep(): void;
  setCut(level: number | null): void;
  setQuality(q: Quality): void;
  setSound(on: boolean): void;
  setLamp(on: boolean): void;
  setSens(v: number): void;
  setScroll(v: number): void;
  setButton(what: number, button: number): void;
  setMusic(v: number): void;
  setVolume(v: number): void;
  /** What the king is to be called, in this game and those after it; empty, and each game names its own again. */
  setKingName(name: string): void;
  /** One of the works is to be taken down - or, asked again at once, left standing. */
  takeDown(s: Struct): void;
  save(): void;
  newGame(): void;
  press(): void;
}

/** Something a dwarf is saying: what, and where on the screen its head is. */
export interface Saying {
  id: number;
  text: string;
  x: number;
  y: number;
}

const RAW = [R_ROCK, R_STONE, R_COAL, R_ORE, R_IRON, R_WOOD];
/** Gold, from the rock to the coin: the ore and the nuggets are shown once there are any. */
const GOLDS = [R_GOLD_ORE, R_NUGGET, R_GOLD];
const MADE = [R_TORCH, R_LANTERN, R_LADDER];
/** Arms: what of them is in the stores and on the racks together. */
const ARMSK = [R_ARMOUR, R_SHIELD, R_SPEAR];
/** What is said over each of the two benches. */
const BENCH_HEAD: Record<'bench' | 'smithy', [string, string]> = {
  bench: ['Workbench', 'The dwarfs make what plans call for by themselves. Ask here for more, to keep in the stores.'],
  smithy: ["Armourer's bench", 'Heavy armour, great shields and spears, made to order of iron and wood. A weapon rack keeps them, and from the rack the dwarfs take them up.'],
};
const SHORT = ['rock', 'coal', 'ore', 'iron', 'coins', 'wood', 'torches', 'lanterns', 'ladders', 'stone', 'gold ore', 'nuggets', 'armour', 'shields', 'spears'];
/** What a furnace turns out, as it is said of the one in hand. */
const FORGE_HEAD: Record<string, [string, string]> = {
  kiln: ['Stone furnace', 'It burns rock into stone - pale, and what the finer pieces are built of: one in twenty seconds, four to a coal. The dwarfs see to it before any other work.'],
  furnace: ['Iron furnace', 'It smelts iron ore: a bar of iron of one ore and one coal, in a minute. The dwarfs see to it before any other work.'],
  goldforge: ['Gold furnace', 'It melts gold ore down into nuggets: one of one ore and one coal, in a minute. The mint strikes coins of them.'],
  mint: ['Mint', 'It strikes coins of gold nuggets: four hundred of one, a coin a second. It burns no coal.'],
};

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

/** How many of a thing, beside its picture. */
const resHtml = (k: number, n: number | string, of = 0): string => `<span class="res${n === 0 ? ' none' : ''}" title="${RES_NAME[k]}">${RES_ICON[k]}<b>${n}</b>${of > 0 ? `<small>/${of}</small>` : ''}</span>`;

/** What something costs, in pictures. */
const costOf = (cost: readonly (readonly [number, number])[]): string => cost.map(([k, n]) => resHtml(k, n)).join('');

function toolCost(t: ToolDef, fine: boolean, g: Game): string {
  if (t.piece) return costOf(pieceCost(t.piece, fine ? FINE : 0)) + (t.id === 'bigpillar' ? '<i>per quarter</i>' : t.id === 'stairs' ? '<i>per step</i>' : '');
  if (t.struct) return costOf(STRUCTS[t.struct].cost);
  if (t.id === 'gate') {
    // The next gate, and what it wants; or how far the one being built has got.
    const next = g.nextGate, plan = g.gatePlan;
    if (!next) return '';
    if (plan) return GATES[plan.level].cost.map(([k, n]) => resHtml(k, Math.min(n, plan.got[k]), n)).join('');
    return costOf(next.cost);
  }
  return '';
}

const KEYS_HELP = `
<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move · <kbd>Shift</kbd> faster<br>
<kbd>Q</kbd><kbd>E</kbd> or right-drag turn · middle-drag slide · wheel zoom<br>
<kbd>Tab</kbd> king or camera · <kbd>Esc</kbd> free the mouse · <kbd>L</kbd> lantern<br>
<kbd>1</kbd>–<kbd>5</kbd> tools · <kbd>0</kbd> back · right-click one step back<br>
click an order to cancel it · <kbd>Shift</kbd>-click the whole of it<br>
click a tree to chop it down · click what was built to take it down<br>
drag, then wheel or <kbd>↑</kbd><kbd>↓</kbd> for depth, then click or <kbd>Enter</kbd><br>
<kbd>G</kbd> gate · <kbd>K</kbd> keep it by night · <kbd>V</kbd> shields<br>
<kbd>X</kbd> cut open · <kbd>PgUp</kbd><kbd>PgDn</kbd> cut level<br>
<kbd>P</kbd> pause · <kbd>-</kbd><kbd>=</kbd> speed`;

export class Hud {
  private readonly res: Text[] = [];
  private readonly made: HTMLElement;
  private readonly folkN: Text;
  private readonly depth: Text;
  private readonly camBtn: HTMLButtonElement;
  private readonly camText: Text;
  private readonly gateBtn: HTMLButtonElement;
  private readonly gateText: Text;
  private readonly keepBtn: HTMLButtonElement;
  private readonly keepText: Text;
  /** How far the gate that is being built has got. */
  private readonly gateNote: HTMLElement;
  private readonly gateNoteText: Text;
  private readonly knockHead: HTMLElement;
  private lastGate = '';
  private readonly clock: Text;
  private readonly look: HTMLElement;
  private readonly cutBox: HTMLElement;
  private readonly cutText: Text;
  private readonly speedBtns: HTMLButtonElement[] = [];
  private readonly toolRows: HTMLElement;
  private readonly toolBtns = new Map<ToolId, HTMLButtonElement>();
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
  private readonly soundBtnText: Text;
  private readonly lampBtn: HTMLButtonElement;
  private readonly btnSel: HTMLSelectElement[] = [];
  private readonly nameBox: HTMLInputElement;
  private readonly bench: HTMLElement;
  private readonly benchRows: Text[] = [];
  private readonly benchLines: HTMLElement[] = [];
  /** Which of the two benches its panel is open for. */
  private benchAt: 'bench' | 'smithy' = 'bench';
  private benchTitle!: HTMLElement;
  /** The weapon racks' panel: which rack it was opened at, what the racks hold, and whether the dwarfs go armed. */
  private readonly rack: HTMLElement;
  private rackOf: Struct | null = null;
  private readonly rackHold: Text;
  private readonly rackSay: Text;
  private readonly rackBtns: HTMLButtonElement[] = [];
  private rackTitle!: HTMLElement;
  private rackLine!: HTMLElement;
  private readonly armsBox: HTMLElement;
  private readonly trade: HTMLElement;
  private readonly tradeRows: HTMLButtonElement[][] = [];
  private readonly tradeLines: HTMLElement[] = [];
  private readonly tradeTitle: Text;
  private readonly tradeHead: HTMLElement;
  /** The trader the panel is open for: its number. */
  private tradeWith = -1;
  private readonly tradeHave: Text;
  private readonly tradeSay: Text;
  /** The furnace's panel: which furnace it is of, how it stands, and the buttons that are lit for what it is set to. */
  private readonly forge: HTMLElement;
  private forgeOf: Struct | null = null;
  private readonly forgeState: Text;
  private readonly forgeHold: Text;
  private readonly forgeFire: HTMLButtonElement[] = [];
  private forgeTitle!: HTMLElement;
  private forgeWhat!: HTMLElement;
  private readonly resBox: HTMLElement[] = [];
  private seenGold = false;
  private readonly says: HTMLElement;
  private readonly bubbles = new Map<number, { e: HTMLElement; text: string }>();
  private readonly meters = new Map<number, { e: HTMLElement; fill: HTMLElement; part: number }>();
  private title: HTMLElement | null = null;
  private slow = 0;
  private lastTool: ToolId | null = null;
  private lastGroup = -2;
  private lastFine = false;
  /** Under arms the tools give way to the shields: whether that was so when they were last drawn, and how the shields stood. */
  private lastArms = -1;

  constructor(private readonly root: HTMLElement, private readonly link: HudLink) {
    // What the dwarfs say goes under everything else that is written.
    this.says = el('div');
    this.says.id = 'says';
    root.append(this.says);

    const top = el('div');
    top.id = 'top';
    const right = el('div');
    right.id = 'topr';

    const store = (k: number, into: HTMLElement): void => {
      const r = el('span', 'res');
      r.innerHTML = RES_ICON[k];
      const n = el('b', '', '0');
      r.title = RES_NAME[k];
      r.append(n);
      into.append(r);
      this.res[k] = new Text(n);
      this.resBox[k] = r;
    };
    const stores = el('div', 'p');
    for (const k of RAW) store(k, stores);
    const golds = el('div', 'p');
    golds.title = 'Gold: dug as ore, melted into nuggets in the gold furnace, struck into coins at the mint';
    for (const k of GOLDS) store(k, golds);
    this.made = el('div', 'p');
    this.made.title = 'Made at the workbench';
    for (const k of MADE) store(k, this.made);
    this.armsBox = el('div', 'p');
    this.armsBox.title = 'Arms, in the stores and on the racks: what the dwarfs wear is not counted';
    for (const k of ARMSK) store(k, this.armsBox);
    top.append(stores, golds, this.made, this.armsBox);

    const folkBox = el('div', 'p stat');
    const folkBtn = el('button', '', '');
    this.folkN = new Text(folkBtn, true);
    folkBtn.title = 'The dwarfs: who is doing what';
    folkBtn.onclick = () => {
      link.press();
      this.folk.classList.toggle('hide');
      this.menu.classList.add('hide');
    };
    const depth = el('span');
    depth.title = 'The deepest level dug';
    this.depth = new Text(depth, true);
    folkBox.append(folkBtn, depth);
    // Who there is and how fast time runs: in the corner below, out of the way of the stores.
    const low = el('div');
    low.id = 'botr';
    low.append(folkBox);

    // The hour, and the gate with it - it is the fall of night that it has to be shut for: in the other corner.
    const lowLeft = el('div');
    lowLeft.id = 'botl';
    const gate = el('div', 'p');
    const clock = el('span', 'clock');
    this.clock = new Text(clock, true);
    gate.append(clock);
    lowLeft.append(gate);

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
    low.append(speed);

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
    this.gateBtn.onclick = () => {
      link.press();
      link.toggleGate();
    };
    this.keepBtn = el('button');
    this.keepText = new Text(this.keepBtn, true);
    this.keepBtn.title = 'Have the dwarfs keep the gate (K): at nightfall the nearest of them runs to shut it, and one opens it at daybreak. Otherwise the king has to go there himself.';
    this.keepBtn.onclick = () => {
      link.press();
      link.toggleKeep();
    };
    this.gateNote = el('span', 'note hide');
    this.gateNoteText = new Text(this.gateNote, true);
    gate.append(this.gateBtn, this.keepBtn, this.gateNote);
    view.append(this.camBtn, this.cutBox, menuBtn);
    right.append(view);
    root.append(top, right, low, lowLeft);

    // The tools: the groups, or the tools of the group that is open.
    const tools = el('div', 'p');
    tools.id = 'tools';
    this.toolRows = el('div', 'rows');
    tools.append(this.toolRows);
    root.append(tools);

    this.guide = el('div', 'p');
    this.guide.id = 'guide';
    this.guideText = new Text(this.guide, true);
    this.warn = el('div', 'p hide');
    this.warn.id = 'warn';
    this.warnText = new Text(this.warn, true);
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
    const yes = el('button', 'on'), no = el('button', '', 'Turn away');
    // (Not "open the gate": the gate is shut and opened in its own right, and a dwarf is let in through it either way.)
    yes.append('Welcome ', el('kbd', '', 'Enter'));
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
    this.knockHead = el('h3', '', 'A knock at the gate');
    this.knock.append(this.knockHead, kp, row, bar);
    root.append(this.knock);

    this.cross = el('div', 'hide');
    this.cross.id = 'cross';
    this.look = el('div', 'p hide');
    this.look.innerHTML = `${ICON.mouse} Click to look round`;
    this.look.id = 'look';
    root.append(this.cross, this.look);

    // The workbench: what is to be made at it.
    this.bench = el('div', 'p panel hide');
    this.bench.id = 'bench';
    const bHead = this.panelHead(BENCH_HEAD.bench[0], BENCH_HEAD.bench[1]);
    this.benchTitle = bHead.querySelector('h3')!;
    this.bench.append(bHead);
    RECIPES.forEach((r, i) => {
      const line = el('div', 'line');
      const what = el('div', 'what');
      const cost = el('small');
      cost.innerHTML = costOf(r.cost);
      what.append(el('b', '', r.name), cost);
      const state = el('span', 'state');
      state.title = 'In the stores · still to be made';
      this.benchRows[i] = new Text(state, true);
      const btns = el('span', 'btns');
      for (const [text, n, tip] of [['−', -1, 'One fewer'], ['+1', 1, 'One more'], ['+5', 5, 'Five more']] as const) {
        const b = el('button', '', text);
        b.title = tip;
        b.onclick = () => {
          link.press();
          link.game.order(r.out, n);
          this.slow = 0;
        };
        btns.append(b);
      }
      line.append(what, state, btns);
      this.benchLines[i] = line;
      this.bench.append(line);
    });
    root.append(this.bench);

    // The weapon racks: what they hold, and whether the dwarfs go armed.
    this.rack = el('div', 'p panel hide');
    this.rack.id = 'rack';
    this.rack.append(this.panelHead('Weapon racks', ''));
    this.rackTitle = this.rack.querySelector('h3')!;
    const rHold = el('div', 'say hold');
    this.rackHold = new Text(rHold, true);
    this.rack.append(rHold);
    {
      const line = el('div', 'line');
      const what = el('div', 'what');
      what.append(el('b', '', 'King and dwarfs'));
      const btns = el('span', 'btns');
      for (const on of [true, false]) {
        const b = el('button', '', on ? 'Call to arms' : 'At ease');
        b.title = on ? 'The king takes his armour, his shield and his spear from this rack, and an even number of dwarfs - as many as there are sets for - go to the weapon racks for theirs' : 'The king lays his arms by here, and each dwarf under arms carries its own back to a rack';
        b.onclick = () => {
          link.press();
          const why = link.game.setMuster(on);
          if (why) this.toast(why, 'bad', 7);
          this.slow = 0;
        };
        this.rackBtns.push(b);
        btns.append(b);
      }
      line.append(what, btns);
      this.rack.append(line);
      this.rackLine = line;
    }
    const rSay = el('div', 'have');
    this.rackSay = new Text(rSay, true);
    this.rack.append(rSay);
    root.append(this.rack);

    // A furnace, or the mint: lit or banked. Which it is, and what is said of it, is put in when it is opened.
    this.forge = el('div', 'p panel hide');
    this.forge.id = 'forge';
    const fHead = this.panelHead('Furnace', '');
    this.forgeTitle = fHead.querySelector('h3')!;
    this.forge.append(fHead);
    const fState = el('div', 'have');
    this.forgeState = new Text(fState, true);
    this.forge.append(fState);
    {
      const line = el('div', 'line');
      const what = el('div', 'what');
      this.forgeWhat = el('b', '', 'Fire');
      what.append(this.forgeWhat);
      const btns = el('span', 'btns');
      for (const on of [true, false]) {
        const b = el('button', '', on ? 'Lit' : 'Banked');
        b.onclick = () => {
          link.press();
          const s = this.forgeOf;
          if (s && s.on !== on) link.game.toggleFurnace(s);
          this.slow = 0;
        };
        this.forgeFire.push(b);
        btns.append(b);
      }
      line.append(what, btns);
      this.forge.append(line);
    }
    const fHold = el('div', 'say hold');
    this.forgeHold = new Text(fHold, true);
    this.forge.append(fHold);
    root.append(this.forge);

    // The market: what the traders give and take.
    this.trade = el('div', 'p panel hide');
    this.trade.id = 'trade';
    const tHead = this.panelHead('Trader', '', false);
    this.tradeHead = tHead.querySelector('h3') as HTMLElement;
    this.tradeTitle = new Text(this.tradeHead);
    this.trade.append(tHead);
    const have = el('div', 'have');
    this.tradeHave = new Text(have, true);
    this.trade.append(have);
    TRADES.forEach((t, i) => {
      const line = el('div', 'line');
      const what = el('div', 'what');
      what.innerHTML = `${resHtml(t.give, t.n)}<span class="arrow">→</span>${resHtml(t.get, t.m)}`;
      const btns = el('span', 'btns');
      const row: HTMLButtonElement[] = [];
      for (const [text, n] of [['×1', 1], ['×5', 5], ['All', 100000]] as const) {
        const b = el('button', '', text);
        b.onclick = () => {
          link.press();
          const r = link.game.trade(this.tradeWith, n);
          this.tradeSay.set(r.done > 0 ? `${t.n * r.done} ${SHORT[t.give]} → ${t.m * r.done} ${SHORT[t.get]}` : r.why);
          this.slow = 0;
        };
        row.push(b);
        btns.append(b);
      }
      this.tradeRows.push(row);
      this.tradeLines.push(line);
      line.append(what, btns);
      this.trade.append(line);
    });
    const say = el('div', 'say');
    this.tradeSay = new Text(say);
    this.trade.append(say);
    root.append(this.trade);

    // Settings and help.
    this.menu = el('div', 'p hide');
    this.menu.id = 'menu';
    this.menu.append(el('h4', '', 'Picture'));
    const qrow = el('div', 'row');
    qrow.title = 'Low is meant for a laptop without a graphics card of its own';
    for (const q of ['low', 'medium', 'high'] as const) {
      const b = el('button', '', q[0].toUpperCase() + q.slice(1));
      b.onclick = () => {
        link.press();
        link.setQuality(q);
      };
      this.qBtns.set(q, b);
      qrow.append(b);
    }
    const fps = el('span', 'fps');
    this.fps = new Text(fps);
    qrow.append(fps);
    this.menu.append(qrow);
    this.menu.append(el('h4', '', 'Sound'));
    // A setting that slides: its picture or its name, the slider, and what it stands at.
    const slide = (name: string, tip: string, lo: number, hi: number, step: number, at: number, say: (v: number) => string, set: (v: number) => void, lead: HTMLElement | null = null): HTMLElement => {
      const row = el('label', 'set');
      row.title = tip;
      const s = el('input'), out = el('output', '', say(at));
      s.type = 'range';
      s.min = String(lo);
      s.max = String(hi);
      s.step = String(step);
      s.value = String(at);
      s.oninput = () => {
        out.textContent = say(Number(s.value));
        set(Number(s.value));
      };
      // Let go, it gives the keys back to the game.
      s.onchange = () => {
        link.press();
        s.blur();
      };
      row.append(lead ?? el('span', '', name), s, out);
      return row;
    };
    const pct = (v: number): string => `${Math.round(v * 100)}%`, times = (v: number): string => `${v.toFixed(1)}×`;
    this.soundBtn = el('button', 'ib');
    this.soundBtnText = new Text(this.soundBtn, true);
    this.soundBtn.title = 'All sound, on or off';
    this.soundBtn.onclick = () => link.setSound(!link.sound);
    this.lampBtn = el('button', 'ib');
    this.lampBtn.innerHTML = RES_ICON[R_LANTERN];
    this.lampBtn.title = 'The lantern you carry under the mountain (L)';
    this.lampBtn.onclick = () => link.setLamp(!link.lamp);
    const srow = el('div', 'row');
    srow.append(this.soundBtn, this.lampBtn);
    this.menu.append(
      srow,
      slide('Music', 'How loud the music is', 0, 1, 0.05, link.music, pct, (v) => link.setMusic(v)),
      slide('Effects', 'How loud everything else is', 0, 1, 0.05, link.volume, pct, (v) => link.setVolume(v)),
    );
    this.menu.append(el('h4', '', 'Mouse'));
    this.menu.append(
      slide('Sensitivity', 'How far the mouse turns the camera', 0.2, 3, 0.1, link.sens, times, (v) => link.setSens(v)),
      slide('Scroll', 'How much a turn of the wheel counts for', 0.2, 3, 0.1, link.scroll, times, (v) => link.setScroll(v)),
    );
    ['Mark · click', 'Slide ground', 'Turn · back'].forEach((name, what) => {
      const row = el('label', 'set');
      row.title = 'Which button of the mouse does this. Choose one that another has, and the two change places. The buttons on the screen are always pressed with the left.';
      const sel = el('select');
      ['Left', 'Middle', 'Right'].forEach((b, i) => {
        const o = el('option', '', b);
        o.value = String(i);
        sel.append(o);
      });
      sel.onchange = () => {
        link.press();
        link.setButton(what, Number(sel.value));
        // The one that had that button has taken the other.
        this.btnSel.forEach((s, i) => (s.value = String(link.buttons[i])));
        sel.blur();
      };
      sel.value = String(link.buttons[what]);
      this.btnSel.push(sel);
      row.append(el('span', '', name), sel);
      this.menu.append(row);
    });
    this.menu.append(el('h4', '', 'Game'));
    const nrow = el('label', 'set');
    nrow.title = 'What the dwarfs call their king, in this game and those after it. Left empty, each new mountain names its own.';
    this.nameBox = el('input');
    this.nameBox.type = 'text';
    this.nameBox.maxLength = 24;
    this.nameBox.spellcheck = false;
    this.nameBox.autocomplete = 'off';
    this.nameBox.onchange = () => link.setKingName(this.nameBox.value);
    this.nameBox.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === 'Escape') this.nameBox.blur();
    };
    const crown = el('span');
    crown.innerHTML = `${ICON.crown} King`;
    nrow.append(crown, this.nameBox);
    const grow = el('div', 'row');
    const save = el('button'), fresh = el('button');
    save.innerHTML = `${ICON.save} Save`;
    save.title = 'The game is kept in this browser, and saved by itself every minute';
    fresh.innerHTML = `${ICON.plus} New`;
    fresh.title = 'Leave this mountain and start a new one';
    save.onclick = () => {
      link.press();
      link.save();
    };
    fresh.onclick = () => {
      if (window.confirm('Start a new mountain? The saved game is replaced.')) link.newGame();
    };
    grow.append(save, fresh);
    this.menu.append(nrow, grow);
    const keys = el('details');
    const keysBody = el('p');
    keysBody.innerHTML = KEYS_HELP;
    keys.append(el('summary', '', 'Keys'), keysBody);
    this.menu.append(keys);
    root.append(this.menu);

    this.folk = el('div', 'p hide');
    this.folk.id = 'folk';
    const list = el('div');
    this.folkList = new Text(list, true);
    this.folk.append(el('h4', '', 'The dwarfs'), list);
    root.append(this.folk);

    // A button that has been clicked would be pressed again by the space bar: let it go.
    root.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement | null)?.closest('button');
      if (b) b.blur();
    });
  }

  /** What the open panel is of, where it is of one of the works: so that it can be taken down from there. */
  private panelOf: Struct | null = null;

  /** Say which of the works the panel that has just been opened is of. */
  panelFor(s: Struct): void {
    this.panelOf = s;
  }

  /** A few things to choose between, at a place on the screen: a click on one does it, and anything else puts them away. */
  choose(x: number, y: number, items: readonly { icon: string; text: string; run: () => void }[]): void {
    this.closeChoice();
    const box = (this.choice = el('div', 'p'));
    box.id = 'choice';
    for (const it of items) {
      const b = el('button');
      b.innerHTML = it.icon;
      b.append(it.text);
      b.onclick = () => {
        this.link.press();
        this.closeChoice();
        it.run();
      };
      box.append(b);
    }
    box.style.left = `${Math.round(x)}px`;
    box.style.top = `${Math.round(y)}px`;
    this.root.append(box);
  }

  /** Put them away again. True if they were up. */
  closeChoice(): boolean {
    if (!this.choice) return false;
    this.choice.remove();
    this.choice = null;
    return true;
  }

  private choice: HTMLElement | null = null;

  private panelHead(title: string, about: string, works = true): HTMLElement {
    const head = el('div', 'head');
    const close = el('button', 'x', '✕');
    close.title = 'Close (Esc)';
    close.onclick = () => {
      this.link.press();
      this.closePanel();
    };
    const h = el('h3', '', title);
    head.append(h);
    if (works) {
      const bin = el('button', 'x bin');
      bin.innerHTML = ICON.bin;
      bin.title = 'Take it down';
      bin.onclick = () => {
        this.link.press();
        const s = this.panelOf;
        this.closePanel();
        if (s) this.link.takeDown(s);
      };
      head.append(bin);
    }
    head.append(close);
    h.title = about;
    const wrap = el('div');
    wrap.append(head);
    return wrap;
  }

  /** The tools as they are to be shown now: the groups, or the tools of the open group under a way back. */
  private drawTools(group: number): void {
    const rows = this.toolRows;
    rows.replaceChildren();
    this.toolBtns.clear();
    const m = this.link.marker;
    const game = this.link.game;
    if (game.kingArmed) {
      // Under arms there is no work to mark: in place of the tools, the shields.
      const up = game.wall;
      const b = el('button', up ? 'shield on' : 'shield');
      const name = el('span');
      name.innerHTML = `${GROUP_ICON[3]}${up ? 'Shields up' : 'Shields down'}`;
      b.append(el('kbd', '', '1'), name);
      b.title = 'Shields up, or down (1, or V). Up, they stand and go as a wall: slowly, each rank thrusting in its turn, and a blow from in front does next to nothing. Down, they march.';
      b.onclick = () => {
        this.link.press();
        const why = game.setWall(!game.wall);
        if (why) this.toast(why, 'bad', 5);
      };
      rows.append(b);
      return;
    }
    if (group < 0) {
      GROUPS.forEach((g, i) => {
        const b = el('button');
        const name = el('span');
        name.innerHTML = `${GROUP_ICON[i]}${g.name}`;
        b.append(el('kbd', '', String(i + 1)), name);
        b.title = `${g.hint}\n${g.tools.map((t) => t.name).join(' · ')}`;
        b.onclick = () => {
          this.link.press();
          this.link.marker.openGroup(i);
        };
        rows.append(b);
      });
      return;
    }
    const g = GROUPS[group];
    const back = el('button', 'back');
    const backName = el('span');
    backName.innerHTML = `${GROUP_ICON[group]}${g.name}`;
    back.append(el('kbd', '', '0'), backName);
    back.title = 'Back to the groups (0, or right-click)';
    back.onclick = () => {
      this.link.press();
      this.link.marker.openGroup(-1);
    };
    rows.append(back);
    g.tools.forEach((t, i) => {
      const b = el('button');
      const name = el('span');
      name.innerHTML = TOOL_ICON[t.id] ?? '';
      name.append(t.name);
      // (There are keys for the first nine of a group; the rest are clicked.)
      b.append(el('kbd', i < 9 ? '' : 'none', i < 9 ? String(i + 1) : '·'), name);
      const cost = toolCost(t, !!g.material && m.fine, this.link.game);
      if (cost) {
        const c = el('small');
        c.innerHTML = cost;
        b.append(c);
      }
      b.title = t.hint;
      b.onclick = () => {
        this.link.press();
        this.link.marker.setTool(t.id);
      };
      b.classList.toggle('on', m.tool === t.id);
      this.toolBtns.set(t.id, b);
      rows.append(b);
    });
    if (g.material) {
      // What its pieces are built of: the number after the last tool changes it.
      const b = el('button', 'of' + (m.fine ? ' fine' : ''));
      const name = el('span');
      name.innerHTML = `${RES_ICON[m.fine ? R_STONE : R_ROCK]}${m.fine ? 'Of stone' : 'Of rock'}`;
      b.append(el('kbd', '', String(g.tools.length + 1)), name);
      b.title = 'What these are built of: rock as it was dug, or stone - rock that has been through the furnace. Press to change.';
      b.onclick = () => {
        this.link.press();
        m.fine = !m.fine;
      };
      rows.append(b);
    }
  }

  private defaultCut(): number {
    // Where there is something to see: a little above the floor the gate is on, or the deepest digging.
    return GROUND + 3;
  }

  /** Say something that goes away again by itself. */
  toast(text: string, kind: '' | 'good' | 'bad' = '', seconds = 6): void {
    if (!text) return;
    const t = el('div', 'p toast ' + kind, text);
    this.toasts.prepend(t);
    while (this.toasts.children.length > 5) this.toasts.lastChild?.remove();
    window.setTimeout(() => t.classList.add('out'), seconds * 1000);
    window.setTimeout(() => t.remove(), seconds * 1000 + 700);
  }

  /** What the dwarfs are saying, each over the head of the one who says it. */
  sayings(list: readonly Saying[]): void {
    const seen = new Set<number>();
    for (const s of list) {
      seen.add(s.id);
      let b = this.bubbles.get(s.id);
      if (!b) {
        b = { e: el('div', 'bubble'), text: '' };
        this.says.append(b.e);
        this.bubbles.set(s.id, b);
      }
      if (b.text !== s.text) {
        b.text = s.text;
        b.e.textContent = s.text;
      }
      b.e.style.transform = `translate(${Math.round(s.x)}px, ${Math.round(s.y)}px) translate(-50%, -100%)`;
    }
    for (const [id, b] of this.bubbles) {
      if (seen.has(id)) continue;
      b.e.remove();
      this.bubbles.delete(id);
    }
  }

  /** How far along a piece of work is, as a small bar over it: `part` from nought to one. */
  bars(list: readonly { id: number; x: number; y: number; part: number; kind?: string }[]): void {
    if (list.length === 0 && this.meters.size === 0) return;
    const seen = new Set<number>();
    for (const s of list) {
      seen.add(s.id);
      let b = this.meters.get(s.id);
      if (!b) {
        const e = el('div', s.kind ? `meter ${s.kind}` : 'meter'), fill = el('i');
        e.append(fill);
        this.says.append(e);
        b = { e, fill, part: -1 };
        this.meters.set(s.id, b);
      }
      const part = Math.round(Math.max(0, Math.min(1, s.part)) * 100);
      if (part !== b.part) {
        b.part = part;
        b.fill.style.width = `${part}%`;
      }
      b.e.style.transform = `translate(${Math.round(s.x)}px, ${Math.round(s.y)}px) translate(-50%, -50%)`;
    }
    for (const [id, b] of this.meters) {
      if (seen.has(id)) continue;
      b.e.remove();
      this.meters.delete(id);
    }
  }

  /** Open the workbench's orders, the market's trade, or a furnace's fire. */
  openBench(at: 'bench' | 'smithy' = 'bench'): void {
    this.closePanel();
    this.benchAt = at;
    this.benchTitle.textContent = BENCH_HEAD[at][0];
    this.benchTitle.title = BENCH_HEAD[at][1];
    RECIPES.forEach((r, i) => this.benchLines[i].classList.toggle('hide', r.at !== at));
    this.bench.classList.remove('hide');
    this.slow = 0;
  }

  openRack(s: Struct): void {
    this.closePanel();
    this.rackOf = s;
    const kings = s.kind === 'kingrack';
    this.rackTitle.textContent = kings ? "King's rack" : 'Weapon racks';
    this.rackTitle.title = kings
      ? "The king's own armour, shield and spear stand here: the dwarfs bring them first of all that is made. Here, and nowhere else, the call to arms is given. He takes an even number of dwarfs with him - as many as there are sets for on the weapon racks. Under arms they do no work: they follow the king."
      : "What is made at the armourer's bench is carried here: armour, shields and spears for the dwarfs who are called to arms. The call is given at the king's rack.";
    this.rackHold.set('');
    this.rackSay.set('');
    this.rack.classList.remove('hide');
    this.slow = 0;
  }

  /** Trade with one of the valley folk: each of them deals in one thing. */
  openTrade(t: Trader): void {
    this.closePanel();
    this.tradeWith = t.id;
    const d = TRADES[t.deal];
    this.tradeTitle.set(`${t.lone ? 'Merchant' : 'Trader'} · ${TRADE_NAME[t.deal].toLowerCase()}`);
    this.tradeHead.title = (
      (d.get === R_GOLD ? `This one takes ${SHORT[d.give]} for gold: ${d.n} for ${d.m}.` : `This one sells cut ${SHORT[d.get]}: ${d.m} for ${d.n} gold.`) +
        (t.lone ? ' It deals in one thing, and tomorrow\'s merchant in another.' : ' Each trader deals in one thing: ask at the other tables for the rest.')
    );
    this.tradeLines.forEach((line, i) => line.classList.toggle('hide', i !== t.deal));
    this.trade.classList.remove('hide');
    this.tradeSay.set('');
    this.slow = 0;
  }

  openFurnace(s: Struct): void {
    this.closePanel();
    const mint = s.kind === 'mint';
    const [title, about] = FORGE_HEAD[s.kind] ?? FORGE_HEAD.furnace;
    this.forgeTitle.textContent = title;
    this.forgeTitle.title = about;
    this.forgeWhat.textContent = mint ? 'Press' : 'Fire';
    this.forgeFire[0].textContent = mint ? 'At work' : 'Lit';
    this.forgeFire[1].textContent = mint ? 'Stopped' : 'Banked';
    this.forgeFire[0].title = mint ? 'Set it to work: it strikes coins while it has nuggets' : 'Light it: it burns while it has coal and something to burn';
    this.forgeFire[1].title = mint ? 'Stop it: nothing is struck, and the dwarfs leave it be' : 'Bank the fire: nothing is burnt, and the dwarfs leave it be';
    this.forgeOf = s;
    // What the last one opened held is not shown for this one: it is filled in at the next frame.
    this.forgeState.set('');
    this.forgeHold.set('');
    this.forge.classList.remove('hide');
    this.slow = 0;
  }

  /** Shut whichever of them is open. False if none was. */
  closePanel(): boolean {
    const open = this.panelOpen;
    this.bench.classList.add('hide');
    this.trade.classList.add('hide');
    this.forge.classList.add('hide');
    this.forgeOf = null;
    this.rack.classList.add('hide');
    this.rackOf = null;
    this.panelOf = null;
    return open;
  }

  get panelOpen(): boolean {
    return !this.bench.classList.contains('hide') || !this.trade.classList.contains('hide') || !this.forge.classList.contains('hide') || !this.rack.classList.contains('hide');
  }

  /** The first screen. `when` is when a game was last saved, if one was; `stale`: there is one from an older version, that cannot be read. */
  showTitle(when: number | null, stale: boolean, onBegin: (resume: boolean) => void): void {
    this.title?.remove();
    const t = (this.title = el('div'));
    t.id = 'title';
    const card = el('div', 'card');
    card.append(el('h1', '', 'Dragon-sickness'), el('div', 'sub', 'dig deep · build under the mountain'));
    if (stale && when === null) card.append(el('p', 'small', 'The old save cannot be read: this begins a new game.'));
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
    const built = (kind: string): boolean => {
      for (const s of g.structs.values()) if (s.kind === kind) return true;
      return false;
    };
    if (g.dug === 0 && g.world.dig.total === 0) return '<kbd>1</kbd><kbd>1</kbd> drag across the rock in the cave · scroll · click';
    if (!g.unlocked) return `Digging · <em>${Math.min(10, g.reach)}/10</em>`;
    // (Not while the king is abroad: then the camera does not go in at the way in, and Tab walks him home.)
    if (!l.seenInside && !g.kingAbroad) return '<kbd>Tab</kbd> go inside as the king';
    if (g.dug > 40 && g.piles.size === 0 && !built('yard')) return 'Stockpile <kbd>3</kbd><kbd>4</kbd>';
    if (g.lights.size === 0 && g.builds.size === 0 && g.total[R_TORCH] > 0) return 'Torch <kbd>3</kbd><kbd>9</kbd> on a wall';
    // A door for the hole: the first of the gates. It is said for a while, and then left to the player.
    if (g.gateLevel === 0 && !g.gatePlan && g.dug > 60 && g.dug < 500) return `${GATES[1].name} <kbd>3</kbd><kbd>5</kbd> ${costOf(GATES[1].cost)}`;
    if (!built('bench') && g.dug > 90) return 'Workbench <kbd>3</kbd><kbd>1</kbd>';
    if (!built('furnace') && g.total[R_ORE] > 0) return 'Iron furnace <kbd>3</kbd><kbd>2</kbd>';
    if (!built('goldforge') && g.total[R_GOLD_ORE] > 0) return 'Gold furnace <kbd>3</kbd><kbd>7</kbd> · room 4 × 4 × 8';
    if (!built('smithy') && g.has('furnace') && g.total[R_IRON] >= 14 && g.dwarfs.length >= 8) return 'Armourer\'s bench <kbd>4</kbd><kbd>1</kbd>';
    if (!built('rack') && g.total[R_ARMOUR] + g.total[R_SHIELD] + g.total[R_SPEAR] > 0) return 'Weapon rack <kbd>4</kbd><kbd>2</kbd>';
    if (built('rack') && !built('kingrack') && !g.muster) return 'King\'s rack <kbd>4</kbd><kbd>3</kbd>';
    if (!built('mint') && g.total[R_NUGGET] > 0) return 'Mint <kbd>3</kbd><kbd>8</kbd>';
    if (g.hoards.length > 0 && g.hoarded >= 1000 && !built('door') && !built('ingate')) return 'Shut the gold in: door <kbd>5</kbd><kbd>1</kbd> · inner gate <kbd>5</kbd><kbd>2</kbd>';
    if (!built('meet') && g.dug > 60 && g.idlers >= 2 && g.total[R_WOOD] >= 2 && ![...g.structs.values()].some((s) => s.kind === 'meet')) return 'Gathering place, under Build <kbd>3</kbd>';
    if (g.total[R_WOOD] < 4 && g.felled === 0 && g.fells.size === 0 && g.dug > 120) return 'Click a tree to chop it down';
    if (!g.market && g.total[R_ROCK] >= 150 && g.gateLevel < GATE.tall && !(g.gatePlan && g.gatePlan.level >= GATE.tall)) return `Traders need the ${GATES[GATE.tall].name.toLowerCase()} <kbd>3</kbd><kbd>5</kbd>`;
    if (!g.market && g.total[R_ROCK] >= 150) return 'Market <kbd>3</kbd><kbd>3</kbd> · hall 20 × 20 × 5';
    return '';
  }

  /** Once a frame. */
  update(dt: number): void {
    const l = this.link, g = l.game, m = l.marker;
    // What follows the cursor is written every frame; the rest a few times a second.
    const big = m.label, small = m.tool === 'none' || (m.phase === 0 && !m.tip) ? m.describe() : m.tip;
    this.labelBig.set(big);
    this.labelSmall.set(small);
    this.label.classList.toggle('hide', !big && !small);
    this.cross.classList.toggle('hide', !l.locked);
    this.look.classList.toggle('hide', !(l.mode === 'king' && !l.locked && l.canLock && !this.titleOpen && !this.panelOpen));
    const arms = g.kingArmed ? (g.wall ? 2 : 1) : 0;
    if (m.group !== this.lastGroup || m.fine !== this.lastFine || arms !== this.lastArms) {
      this.lastGroup = m.group;
      this.lastFine = m.fine;
      this.lastArms = arms;
      this.lastTool = null;
      this.drawTools(m.group);
    }
    if (m.tool !== this.lastTool) {
      this.lastTool = m.tool;
      for (const [id, b] of this.toolBtns) b.classList.toggle('on', id === m.tool);
    }
    if (g.knocking) this.knockBar.style.width = `${Math.max(0, (g.knockTime / DWARF.knockWait) * 100)}%`;

    this.slow -= dt;
    if (this.slow > 0) return;
    this.slow = 0.2;
    for (let k = 0; k < R_COUNT; k++) this.res[k]?.set(String(g.total[k]));
    // Arms are counted where they lie and where they stand: in the stores, and on the racks.
    const racked = g.racked();
    ARMSK.forEach((k, i) => this.res[k]?.set(String(g.total[k] + racked[i])));
    const anyArms = racked[0] + racked[1] + racked[2] + g.total[R_ARMOUR] + g.total[R_SHIELD] + g.total[R_SPEAR] > 0;
    this.armsBox.classList.toggle('hide', !anyArms && !g.has('smithy') && !g.has('rack') && !g.has('kingrack') && g.armedCount === 0);
    // Ore and nuggets of gold are not spoken of until there are some.
    if (g.total[R_GOLD_ORE] > 0) this.seenGold = true;
    this.resBox[R_GOLD_ORE]?.classList.toggle('hide', !this.seenGold);
    this.resBox[R_NUGGET]?.classList.toggle('hide', !this.seenGold && g.total[R_NUGGET] === 0);
    this.made.classList.toggle('hide', !g.hasBench && g.total[R_TORCH] + g.total[R_LANTERN] + g.total[R_LADDER] === 0);
    this.folkN.set(`${ICON.folk}<b>${g.dwarfs.length}</b>/${DWARF.max}`);
    this.depth.set(`${ICON.depth}<b>${g.deepest}</b>`);
    for (const b of this.speedBtns) b.classList.toggle('on', Number(b.dataset.n) === l.speed);
    this.camBtn.disabled = !g.unlocked;
    this.camText.set(!g.unlocked ? `${ICON.lock}${Math.min(10, g.reach)}/10` : `${l.mode === 'orbit' ? ICON.crown : ICON.eye}<kbd>Tab</kbd>`);
    this.camBtn.title = !g.unlocked ? 'Go inside: opens when the dwarfs have dug ten cells into the mountain' : l.mode === 'orbit' ? 'Be the king (Tab)' : 'Back to the camera (Tab)';
    // Until a gate is built there is none to shut, and none to keep.
    const plan = g.gatePlan;
    this.gateBtn.classList.toggle('hide', g.gateLevel === 0);
    this.keepBtn.classList.toggle('hide', g.gateLevel === 0);
    this.gateNote.classList.toggle('hide', !plan);
    const gateKey = `${g.gateLevel}:${plan ? plan.got.join(',') : ''}`;
    if (gateKey !== this.lastGate) {
      this.lastGate = gateKey;
      // What the Gate tool is called, and what it wants, has changed.
      this.lastGroup = -2;
      if (plan) {
        this.gateNote.title = `Building the ${GATES[plan.level].name.toLowerCase()}`;
        this.gateNoteText.set(ICON.hammer + GATES[plan.level].cost.map(([k, n]) => resHtml(k, Math.min(n, plan.got[k]), n)).join(''));
      }
    }
    this.knockHead.textContent = g.gateLevel > 0 ? 'A knock at the gate' : 'A call at the cave';
    this.gateText.set(`${g.gateShut ? ICON.lock : ICON.unlock}<kbd>G</kbd>`);
    this.gateBtn.classList.toggle('on', g.gateShut);
    const near = g.kingAtGate;
    this.gateBtn.classList.toggle('far', !near);
    this.gateBtn.title = (g.gateShut ? 'The gate is shut. ' : 'The gate is open. ') + (near
      ? 'Shut the gate, or open it (G). The dwarfs push through it either way; daylight, the king, traders and raiders do not.'
      : 'The king has to be at the gate to shut it or open it (G).');
    this.keepText.set(`${ICON.moon}<kbd>K</kbd>`);
    this.keepBtn.classList.toggle('on', g.gateKept);
    // The hour: how far the day or the night has got.
    const night = g.night;
    const part = night ? (g.hour - DAY.light) / (1 - DAY.light) : g.hour / DAY.light;
    const left = Math.max(0, Math.ceil(((night ? 1 : DAY.light) - g.hour) * DAY.len / 60));
    this.clock.set(`<span title="${night ? `Night ${g.days + 1}: day breaks in about ${left} min` : `Day ${g.days + 1}: night falls in about ${left} min`}">${night ? '☾' : '☀'} ${g.days + 1}<i style="--p:${Math.round(part * 100)}%"></i></span>`);
    this.cutBox.style.display = l.mode === 'orbit' ? 'inline-flex' : 'none';
    const cut = l.cut;
    this.cutText.set(cut === null ? `${ICON.cut}<kbd>X</kbd>` : `${ICON.cut}${cut - 1 - GROUND >= 0 ? '+' : '−'}${Math.abs(cut - 1 - GROUND)}`);
    const step = this.nextStep(g);
    this.guideText.set(step);
    this.guide.classList.toggle('hide', !step || this.titleOpen);
    const baffled = g.baffled, lacking = g.lacking;
    this.warn.classList.toggle('hide', baffled === 0 && lacking === 0);
    if (lacking !== 0) {
      let icons = '';
      for (let k = 0; k < R_COUNT; k++) if (lacking & (1 << k)) icons += `<span class="res" title="${RES_NAME[k]}">${RES_ICON[k]}</span>`;
      this.warn.title = 'What is planned waits for these: there is not enough';
      this.warnText.set(`Short of ${icons}`);
    } else if (baffled > 0) {
      this.warn.title = 'They reach only a cell from where they stand, and two up: give them steps, a ladder (Build), or a way round';
      this.warnText.set(`${ICON.folk}<b>${baffled}</b> cannot reach ${baffled === 1 ? 'its' : 'their'} work`);
    }
    this.knock.classList.toggle('hide', !g.knocking);
    if (g.knocking && g.visitor) this.knockText.set(`<b>${g.visitor.name}</b> asks to join you.`);
    for (const [q, b] of this.qBtns) b.classList.toggle('on', q === l.quality);
    this.soundBtnText.set(l.sound ? ICON.sound : ICON.mute);
    this.soundBtn.classList.toggle('on', l.sound);
    this.lampBtn.classList.toggle('on', l.lamp);
    if (!this.menu.classList.contains('hide')) {
      this.fps.set(`${Math.round(l.fps)} fps`);
      // The king's name, as this game has it - unless it is being written just now.
      if (document.activeElement !== this.nameBox && this.nameBox.value !== g.king.name) this.nameBox.value = g.king.name;
    }
    if (!this.folk.classList.contains('hide')) {
      this.folkList.set(g.dwarfs.map((d) => `<div><b>${d.name}</b><span>${g.describe(d)}${d.load > 0 ? ' · ' + d.load : ''}</span></div>`).join(''));
    }
    if (!this.bench.classList.contains('hide')) {
      if (!g.has(this.benchAt)) this.bench.classList.add('hide');
      RECIPES.forEach((r, i) => {
        if (r.at !== this.benchAt) return;
        const want = g.craftWant(i), asked = g.orders[r.out];
        const on = ARMSK.indexOf(r.out);
        this.benchRows[i].set(`<b>${g.total[r.out]}</b>${on >= 0 && racked[on] > 0 ? ` +${racked[on]} racked` : ''}${want > 0 ? ` <em>+${want}</em>` : ''}${asked > 0 && on < 0 ? ` <small>(${asked})</small>` : ''}`);
      });
    }
    if (!this.rack.classList.contains('hide')) {
      const s = this.rackOf;
      if (!s || g.structs.get(s.id) !== s || !s.built || s.remove) this.closePanel();
      else {
        const kings = s.kind === 'kingrack';
        let racks = 0;
        for (const r of g.structs.values()) if (r.kind === 'rack' && r.built) racks++;
        this.rackHold.set(
          (kings
            ? `<div class="row"><em>King</em>${ARMSK.map((k, i) => resHtml(k, s.arms[i], ARMS.kingRack)).join('')}</div>` +
              (racks > 0 ? `<div class="row"><em>Racks</em>${ARMSK.map((k, i) => resHtml(k, racked[i], ARMS.rack * racks)).join('')}</div>` : '')
            : `<div class="row"><em>This rack</em>${ARMSK.map((k, i) => resHtml(k, s.arms[i], ARMS.rack)).join('')}</div>` +
              (racks > 1 ? `<div class="row"><em>All racks</em>${ARMSK.map((k, i) => resHtml(k, racked[i], ARMS.rack * racks)).join('')}</div>` : '')) +
            `<div class="row"><em>Stores</em>${ARMSK.map((k) => resHtml(k, g.total[k])).join('')}</div>`,
        );
        // The call is given at the king's rack, and nowhere else - unless that is gone, and they are to stand down.
        const kr = g.kingRack;
        this.rackLine.classList.toggle('hide', !kings && !(g.muster && !kr));
        this.rackBtns[0].classList.toggle('hide', !kings);
        this.rackBtns[0].classList.toggle('on', g.muster);
        this.rackBtns[1].classList.toggle('on', !g.muster);
        this.rackBtns[0].disabled = !g.muster && !g.kingSet;
        const armed = g.armedCount, folk = g.dwarfs.filter((d) => !d.visitor).length;
        const sets = Math.min(racked[0], racked[1], racked[2]);
        // He takes an even number with him: the front rank of the block is one longer than the rear, with him in it.
        const would = Math.min(sets, folk) & ~1;
        const lacks = ['armour', 'shield', 'spear'].filter((_, i) => !kr || kr.arms[i] < 1);
        this.rackSay.set(
          `<span class="who">${
            g.muster
              ? `<b class="lit">Under arms</b> · ${armed >= folk ? 'all armed' : `${armed} armed · ${sets} ${sets === 1 ? 'set' : 'sets'} left`}`
              : armed > 0
                ? `At ease · ${armed} bringing arms back`
                : !kr
                  ? "No king's rack <kbd>4</kbd><kbd>3</kbd>"
                  : lacks.length > 0
                    ? `The king's rack wants ${lacks.join(', ')}`
                    : kings
                      ? `Ready · ${would === 0 ? 'he would go alone' : `${would} would follow`}`
                      : "The call is given at the king's rack"
          }</span>`,
        );
      }
    }
    if (!this.forge.classList.contains('hide')) {
      const s = this.forgeOf;
      if (!s || g.structs.get(s.id) !== s || !s.built || s.remove) this.closePanel();
      else {
        const def = SMELT[s.kind]!;
        const mint = def.perCoal === 0;
        const left = Math.max(1, Math.ceil(def.time - s.t));
        const dry = !mint && s.coal === 0 && s.heat === 0;
        const lacks = s.held === 0 && dry ? `${SHORT[def.in]} and coal` : s.held === 0 ? SHORT[def.in] : 'coal';
        this.forgeState.set(
          `<span class="who">${
            !s.on
              ? mint ? 'Stopped' : 'Banked'
              : s.lit
                ? `<b class="lit">${mint ? 'Striking' : 'Burning'}</b> · ${left}${mint ? ' left' : ' s'}`
                : s.made >= def.plate
                  ? mint ? 'Chest full' : 'Plate full'
                  : `Waiting for ${lacks}`
          }</span>`,
        );
        this.forgeFire[0].classList.toggle('on', s.on);
        this.forgeFire[1].classList.toggle('on', !s.on);
        this.forgeHold.set(
          `<div class="row"><em>In</em>${mint ? '' : resHtml(R_COAL, s.coal, FURNACE_CFG.hopper)}${resHtml(def.in, s.held, def.hold)}</div>` +
            `<div class="row"><em>Out</em>${resHtml(def.out, s.made)}</div>`,
        );
      }
    }
    if (!this.trade.classList.contains('hide')) {
      const who = g.traders.find((t) => t.id === this.tradeWith && !t.raid);
      const here = !!who && who.state === 1;
      const d = who ? TRADES[who.deal] : null;
      this.tradeHave.set(
        (d ? [d.give, d.get] : [R_GOLD]).map((k) => resHtml(k, g.total[k])).join('') +
          `<div class="who">${here ? `${ICON.clock} ${Math.max(1, Math.ceil(who.t / 60))} min` : 'Gone'}</div>`,
      );
      TRADES.forEach((t, i) => {
        const can = here && who.deal === i && g.spare(t.give) >= t.n;
        for (const b of this.tradeRows[i]) b.disabled = !can;
      });
    }
  }
}
