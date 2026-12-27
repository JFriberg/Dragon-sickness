// What is written on the screen: the stores, the tools, what to do next, who is at the gate, and what the
// dwarfs say to their king.
import './hud.css';
import type { Quality } from '../render/stage';
import { FINE, RES_KEY, RES_NAME, R_ARMOUR, R_COAL, R_COUNT, R_GOLD, R_GOLD_ORE, R_IRON, R_LADDER, R_LANTERN, R_NUGGET, R_ORE, R_ROCK, R_SHIELD, R_SPEAR, R_STONE, R_TORCH, R_WOOD } from '../sim/blocks';
import { ARMS, DAY, DWARF, FURNACE_CFG, GATE, GATES, GROUND, RECIPES, SMELT, STRUCTS, TRADES, TRADE_NAME, pieceCost } from '../sim/config';
import type { Game, Struct, Trader } from '../sim/game';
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

const RES_COLOUR = ['#6f6e6c', '#1c1d22', '#8a4a2c', '#7b8390', '#f6b21a', '#8a6642', '#e8842a', '#ffd27a', '#a5825a', '#bdb7ab', '#a98a3c', '#ffd95a', '#8f9aa6', '#6f7c8c', '#b59a6c'];
const RAW = [R_ROCK, R_STONE, R_COAL, R_ORE, R_IRON, R_WOOD];
/** Gold, from the rock to the coin: the ore and the nuggets are shown once there are any. */
const GOLDS = [R_GOLD_ORE, R_NUGGET, R_GOLD];
const MADE = [R_TORCH, R_LANTERN, R_LADDER];
/** Arms: what of them is in the stores and on the racks together. */
const ARMSK = [R_ARMOUR, R_SHIELD, R_SPEAR];
/** What is said over each of the two benches. */
const BENCH_HEAD: Record<'bench' | 'smithy', [string, string]> = {
  bench: ['The workbench', 'The dwarfs make what plans call for by themselves. Ask here for more, to keep in the stores.'],
  smithy: ["The armourer's bench", 'Heavy armour, great shields and spears, made to order of iron and wood. A weapon rack keeps them, and from the rack the dwarfs take them up.'],
};
const SHORT = ['rock', 'coal', 'ore', 'iron', 'coins', 'wood', 'torches', 'lanterns', 'ladders', 'stone', 'gold ore', 'nuggets', 'armour', 'shields', 'spears'];
/** What a furnace turns out, as it is said of the one in hand. */
const ONE: Record<string, string> = { kiln: 'A stone', furnace: 'A bar of iron', goldforge: 'A nugget of gold', mint: 'A coin' };
const FORGE_HEAD: Record<string, [string, string]> = {
  kiln: ['The stone furnace', 'It burns rock into stone - pale, and what the finer pieces are built of: one in twenty seconds, four to a coal. The dwarfs see to it before any other work.'],
  furnace: ['The iron furnace', 'It smelts iron ore: a bar of iron of one ore and one coal, in a minute. The dwarfs see to it before any other work.'],
  goldforge: ['The gold furnace', 'It melts gold ore down into nuggets: one of one ore and one coal, in a minute. The mint strikes coins of them.'],
  mint: ['The mint', 'It strikes coins of gold nuggets: four hundred of one, a coin a second. It burns no coal.'],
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

/** What something costs, in words: "2 rock · 1 coal". */
const costOf = (cost: readonly (readonly [number, number])[]): string => cost.map(([k, n]) => `${n} ${RES_KEY[k]}`).join(' · ');

function toolCost(t: ToolDef, fine: boolean, g: Game): string {
  if (t.piece) return costOf(pieceCost(t.piece, fine ? FINE : 0)) + (t.id === 'bigpillar' ? ' a quarter' : t.id === 'stairs' ? ' a step' : '');
  if (t.struct) return costOf(STRUCTS[t.struct].cost);
  if (t.id === 'gate') {
    // The next gate, and what it wants; or how far the one being built has got.
    const next = g.nextGate, plan = g.gatePlan;
    if (!next) return 'the great gate stands';
    if (plan) return `${next.name.toLowerCase()} · ${GATES[plan.level].cost.map(([k, n]) => `${Math.min(n, plan.got[k])}/${n} ${RES_KEY[k]}`).join(' · ')}`;
    return `${next.name.toLowerCase()} · ${costOf(next.cost)}`;
  }
  return '';
}

const KEYS_HELP = `
<b>Out of doors</b> — <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move · <kbd>Q</kbd><kbd>E</kbd> or right-drag turn and tilt · middle-drag slides the ground · wheel zooms to the cursor · bring the camera up close to the way in to go in - or, if the king walked out of a tunnel of his own, up close to that · with nothing in hand, click the ground and the king walks there: in at the way in, and you are him again<br>
<b>Under the mountain</b> — you are the king: the mouse turns his head (click the view; <kbd>Esc</kbd> frees the mouse) · <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk · <kbd>Shift</kbd> run (not in armour) · walk out by the way in, or by any tunnel that opens to the sky, to leave · <kbd>L</kbd> lantern<br>
<b>Tools</b> — a number opens a group, a number picks from it: <kbd>1</kbd><kbd>1</kbd> dig flat, <kbd>1</kbd><kbd>2</kbd> stairs up, <kbd>2</kbd><kbd>1</kbd> block, <kbd>2</kbd><kbd>4</kbd> stairs, <kbd>2</kbd><kbd>5</kbd> of rock or of stone, <kbd>3</kbd><kbd>4</kbd> stockpile, <kbd>3</kbd><kbd>5</kbd> the next gate … · <kbd>6</kbd> fell trees · <kbd>0</kbd> back to the groups · right-click one step back<br>
<b>Under arms</b> — the call is given at the king's rack (<kbd>7</kbd><kbd>3</kbd> builds it; click it) · there are no tools then, only <kbd>1</kbd> or <kbd>V</kbd>: shields up, a slow wall that thrusts by ranks, or shields down, on the march · out of doors, click to send the king and his band, press and pull to say which way they face<br>
<b>Marking</b> — drag across a face and let go, then <b>scroll</b> or <kbd>↑</kbd><kbd>↓</kbd> for how far, and click · <kbd>Enter</kbd> also sets it, and welcomes one who knocks<br>
<b>Click</b> with nothing in hand: a furnace, to bank or light it and to have it burn ore into iron or rock into stone · a workbench, to order from it · a trader, to trade<br>
<kbd>G</kbd> shut or open the gate - once one is built - with the king at it · <kbd>K</kbd> have the dwarfs keep it by night (raiders rob a market whose gate stands open) · <kbd>X</kbd> cut the mountain open to plan in · <kbd>Tab</kbd> king or camera · <kbd>P</kbd> pause · <kbd>-</kbd><kbd>=</kbd> speed`;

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
  private readonly bench: HTMLElement;
  private readonly benchRows: Text[] = [];
  private readonly benchLines: HTMLElement[] = [];
  /** Which of the two benches its panel is open for. */
  private benchAt: 'bench' | 'smithy' = 'bench';
  private benchTitle!: HTMLElement;
  private benchAbout!: HTMLElement;
  /** The weapon racks' panel: which rack it was opened at, what the racks hold, and whether the dwarfs go armed. */
  private readonly rack: HTMLElement;
  private rackOf: Struct | null = null;
  private readonly rackHold: Text;
  private readonly rackSay: Text;
  private readonly rackBtns: HTMLButtonElement[] = [];
  private rackTitle!: HTMLElement;
  private rackAbout!: HTMLElement;
  private rackLine!: HTMLElement;
  private readonly armsBox: HTMLElement;
  private readonly trade: HTMLElement;
  private readonly tradeRows: HTMLButtonElement[][] = [];
  private readonly tradeLines: HTMLElement[] = [];
  private readonly tradeTitle: Text;
  private readonly tradeNote: Text;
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
  private forgeAbout!: HTMLElement;
  private forgeWhat!: HTMLElement;
  private forgeWhatSmall!: HTMLElement;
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
      const sw = el('i');
      sw.style.background = RES_COLOUR[k];
      const n = el('b', '', '0');
      r.title = RES_NAME[k];
      r.append(sw, n, el('span', '', SHORT[k]));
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
    const hint = el('div', 'hint');
    this.hint = new Text(hint);
    tools.append(this.toolRows, hint);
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
    this.look = el('div', 'p hide', 'Click the view to look round with the mouse');
    this.look.id = 'look';
    root.append(this.cross, this.look);

    // The workbench: what is to be made at it.
    this.bench = el('div', 'p panel hide');
    this.bench.id = 'bench';
    const bHead = this.panelHead(BENCH_HEAD.bench[0], BENCH_HEAD.bench[1]);
    this.benchTitle = bHead.querySelector('h3')!;
    this.benchAbout = bHead.querySelector('p.about')!;
    this.bench.append(bHead);
    RECIPES.forEach((r, i) => {
      const line = el('div', 'line');
      const what = el('div', 'what');
      what.append(el('b', '', r.name), el('small', '', `${costOf(r.cost)} each`));
      const state = el('span', 'state');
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
    this.rack.append(this.panelHead('The weapon racks', ''));
    this.rackTitle = this.rack.querySelector('h3')!;
    this.rackAbout = this.rack.querySelector('p.about')!;
    const rHold = el('div', 'say hold');
    this.rackHold = new Text(rHold, true);
    this.rack.append(rHold);
    {
      const line = el('div', 'line');
      const what = el('div', 'what');
      what.append(el('b', '', 'The king and his dwarfs'), el('small', '', 'under arms, or at ease'));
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
    const fHead = this.panelHead('The furnace', '');
    this.forgeTitle = fHead.querySelector('h3')!;
    this.forgeAbout = fHead.querySelector('p.about')!;
    this.forge.append(fHead);
    const fState = el('div', 'have');
    this.forgeState = new Text(fState, true);
    this.forge.append(fState);
    {
      const line = el('div', 'line');
      const what = el('div', 'what');
      this.forgeWhat = el('b', '', 'The fire');
      this.forgeWhatSmall = el('small', '', 'lit, or banked to rest');
      what.append(this.forgeWhat, this.forgeWhatSmall);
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
    const tHead = this.panelHead('A trader from the valley', '');
    this.tradeTitle = new Text(tHead.querySelector('h3') as HTMLElement);
    this.tradeNote = new Text(tHead.querySelector('.about') as HTMLElement);
    this.trade.append(tHead);
    const have = el('div', 'have');
    this.tradeHave = new Text(have, true);
    this.trade.append(have);
    TRADES.forEach((t, i) => {
      const line = el('div', 'line');
      const what = el('div', 'what');
      what.append(el('b', '', `${t.n} ${SHORT[t.give]}`), el('span', 'arrow', '→'), el('b', '', `${t.m} ${SHORT[t.get]}`));
      const btns = el('span', 'btns');
      const row: HTMLButtonElement[] = [];
      for (const [text, n] of [['×1', 1], ['×5', 5], ['All', 100000]] as const) {
        const b = el('button', '', text);
        b.onclick = () => {
          link.press();
          const r = link.game.trade(this.tradeWith, n);
          this.tradeSay.set(r.done > 0 ? `Done: ${t.n * r.done} ${SHORT[t.give]} for ${t.m * r.done} ${SHORT[t.get]}.${n < 100000 && r.why ? ' ' + r.why + '.' : ''}` : r.why + '.');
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

    // A button that has been clicked would be pressed again by the space bar: let it go.
    root.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement | null)?.closest('button');
      if (b) b.blur();
    });
  }

  private panelHead(title: string, about: string): HTMLElement {
    const head = el('div', 'head');
    const close = el('button', 'x', '✕');
    close.title = 'Close (Esc)';
    close.onclick = () => {
      this.link.press();
      this.closePanel();
    };
    const h = el('h3', '', title);
    head.append(h, close);
    const wrap = el('div');
    wrap.append(head, el('p', 'about', about));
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
      b.append(el('kbd', '', '1'), el('span', '', up ? 'Shields up' : 'Shields down'), el('small', '', up ? 'a wall · slow · safe from the front' : 'on the march · quick · half as safe'));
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
        b.append(el('kbd', '', String(i + 1)), el('span', '', g.name), el('small', '', g.tools.map((t) => t.name).join(' · ')));
        b.title = g.hint;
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
    back.append(el('kbd', '', '0'), el('span', '', `‹ ${g.name}`));
    back.title = 'Back to the groups (0, or right-click)';
    back.onclick = () => {
      this.link.press();
      this.link.marker.openGroup(-1);
    };
    rows.append(back);
    g.tools.forEach((t, i) => {
      const b = el('button');
      b.append(el('kbd', '', String(i + 1)), el('span', '', t.name));
      const cost = toolCost(t, !!g.material && m.fine, this.link.game);
      if (cost) b.append(el('small', '', cost));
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
      const sw = el('i');
      sw.style.background = RES_COLOUR[m.fine ? R_STONE : R_ROCK];
      const name = el('span', '', m.fine ? 'Of stone' : 'Of rock');
      name.prepend(sw);
      b.append(el('kbd', '', String(g.tools.length + 1)), name, el('small', '', m.fine ? 'pale and dressed · rock burnt in the furnace' : 'dark and rough · as it was dug'));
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
    this.benchAbout.textContent = BENCH_HEAD[at][1];
    RECIPES.forEach((r, i) => this.benchLines[i].classList.toggle('hide', r.at !== at));
    this.bench.classList.remove('hide');
    this.slow = 0;
  }

  openRack(s: Struct): void {
    this.closePanel();
    this.rackOf = s;
    const kings = s.kind === 'kingrack';
    this.rackTitle.textContent = kings ? "The king's rack" : 'The weapon racks';
    this.rackAbout.textContent = kings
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
    this.tradeTitle.set(`${t.lone ? 'A travelling merchant' : 'A trader from the valley'} · ${TRADE_NAME[t.deal].toLowerCase()}`);
    this.tradeNote.set(
      (d.get === R_GOLD ? `This one takes ${SHORT[d.give]} for gold: ${d.n} for ${d.m}.` : `This one sells cut ${SHORT[d.get]}: ${d.m} for ${d.n} gold.`) +
        (t.lone ? ' It deals in one thing, and tomorrow\'s merchant in another.' : ' Each trader deals in one thing: ask at the other tables for the rest.'),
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
    this.forgeAbout.textContent = about;
    this.forgeWhat.textContent = mint ? 'The press' : 'The fire';
    this.forgeWhatSmall.textContent = mint ? 'at work, or stopped' : 'lit, or banked to rest';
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
    card.append(el('p', '', 'Five dwarfs on the road, what they could carry, and a hole in the foot of a mountain with nothing behind it but rock.'));
    card.append(el('p', '', 'Mark out a tunnel and they will cut it. Leave pillars, or the roof comes down. Ten cells in, you go under the mountain yourself: as their king, on your own feet.'));
    if (stale && when === null) card.append(el('p', 'small', 'The game saved here is from an earlier version and cannot be read: the dwarfs work by other rules now. This begins a new one.'));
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
    const built = (kind: string): boolean => {
      for (const s of g.structs.values()) if (s.kind === kind) return true;
      return false;
    };
    if (g.dug === 0 && g.world.dig.total === 0) return 'Press <kbd>1</kbd> for <em>Dig</em>, then <kbd>1</kbd> for <em>Flat</em>, and drag across the rock at the back of the cave mouth. Let go, <em>scroll</em> (or press <kbd>↑</kbd>) for depth, and click.';
    if (!g.unlocked) return `The dwarfs are cutting. <em>${Math.min(10, g.reach)} of 10</em> cells in — then you can go inside.`;
    // (Not while the king is abroad: then the camera does not go in at the way in, and Tab walks him home.)
    if (!l.seenInside && !g.kingAbroad) return 'The way in is open. Bring the camera up close to it, or press <kbd>Tab</kbd>: you go in as the king.';
    if (l.mode === 'king' && g.time < 400 && g.builds.size === 0 && g.lights.size === 0) return 'You are the king. Mark work as before; <em>walk out of doors</em> to look from outside again.';
    if (g.dug > 40 && g.piles.size === 0 && !built('yard')) return 'What is dug lies where it was set down. A <em>Stockpile</em> under the mountain gathers it: <em>Construct</em> <kbd>3</kbd>, then <kbd>4</kbd>, on a floor four cells by four.';
    if (g.lights.size === 0 && g.builds.size === 0 && g.total[R_TORCH] > 0) return 'It is dark in there, and you have torches: <em>Place</em> <kbd>4</kbd>, <em>Torch</em> <kbd>1</kbd>, and click a wall.';
    // A door for the hole: the first of the gates. It is said for a while, and then left to the player.
    if (g.gateLevel === 0 && !g.gatePlan && g.dug > 60 && g.dug < 500) return `Nothing shuts the way in. <em>Construct</em> <kbd>3</kbd>, then <em>Entrance gate</em> <kbd>5</kbd>, has a <em>${GATES[1].name.toLowerCase()}</em> built of ${costOf(GATES[1].cost)} — <em>Gather</em> <kbd>6</kbd> fells trees for it.`;
    if (!built('bench') && g.dug > 90) return 'A <em>Workbench</em> — <kbd>3</kbd>, then <kbd>1</kbd> — makes torches and lanterns of iron, and ladders of wood.';
    if (!built('furnace') && g.total[R_ORE] > 0) return 'There is ore in the stores. An <em>Iron furnace</em> — <kbd>3</kbd>, then <kbd>2</kbd> — makes iron of ore and coal.';
    if (!built('goldforge') && g.total[R_GOLD_ORE] > 0) return 'There is gold ore in the stores. A <em>Gold furnace</em> — <kbd>3</kbd>, then <kbd>7</kbd>, in a room four cells by four and eight high — melts it into nuggets.';
    if (!built('smithy') && g.has('furnace') && g.total[R_IRON] >= 14 && g.dwarfs.length >= 8) return 'Iron to spare? An <em>Armourer\'s bench</em> — <kbd>7</kbd>, then <kbd>1</kbd> — makes heavy armour, great shields and spears of it.';
    if (!built('rack') && g.total[R_ARMOUR] + g.total[R_SHIELD] + g.total[R_SPEAR] > 0) return 'Arms are made, and lie in the stores. A <em>Weapon rack</em> — <kbd>7</kbd>, then <kbd>2</kbd> — keeps them, and from it the dwarfs take them up.';
    if (built('rack') && !built('kingrack') && !g.muster) return "The dwarfs' arms have a rack. The king's own want a <em>King's rack</em> — <kbd>7</kbd>, then <kbd>3</kbd>: there, and nowhere else, the call to arms is given.";
    if (!built('mint') && g.total[R_NUGGET] > 0) return 'There are nuggets of gold in the stores. A <em>Mint</em> — <kbd>3</kbd>, then <kbd>8</kbd> — strikes each of them into 400 coins.';
    if (g.hoards.length > 0 && g.hoarded >= 1000 && !built('door') && !built('ingate')) return 'The hoard lies open to whoever gets in. A <em>Door</em> — <kbd>8</kbd>, then <kbd>2</kbd> — shuts a way one cell wide and two high; an <em>Inner gate</em> — <kbd>3</kbd> — one two wide and three high. Shut, they stop all but your own folk.';
    if (!built('meet') && g.dug > 60 && g.idlers >= 2 && g.total[R_WOOD] >= 2 && ![...g.structs.values()].some((s) => s.kind === 'meet')) return 'Dwarfs with nothing to do stand where they are. A <em>Gathering place</em> — <kbd>4</kbd>, then <kbd>4</kbd>, on a floor under the mountain — gives them somewhere to go: a cask to stand about, to talk, smoke and drink.';
    if (g.total[R_WOOD] < 4 && g.felled === 0 && g.fells.size === 0 && g.dug > 120) return 'Wood comes from the trees out of doors: <em>Gather</em> <kbd>6</kbd>, then click a tree or drag across a stand of them.';
    if (!g.market && g.total[R_ROCK] >= 150 && g.gateLevel < GATE.tall && !(g.gatePlan && g.gatePlan.level >= GATE.tall)) return `Rock to spare? The folk of the valley pay gold for it at a market - but they stand a head and more over a dwarf, push loaded barrows, and come in by nothing lower than a <em>${GATES[GATE.tall].name.toLowerCase()}</em>: <em>Construct</em> <kbd>3</kbd>, then <em>Gate</em> <kbd>5</kbd>.`;
    if (!g.market && g.total[R_ROCK] >= 150) return 'Rock to spare? A <em>Market</em> — <kbd>3</kbd>, then <kbd>3</kbd>, in a hall dug for it under the mountain, 20 by 20 and 5 high — brings traders who pay gold for it, and sell wood.';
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
      if (arms > 0) this.hint.set(`Under arms nothing is marked or built. Out of doors, click the ground to send the king and his band; hold and pull to say which way they face. They stand down at ${g.kingRack ? "the king's rack" : 'a weapon rack'}.`);
      else this.hint.set(m.def?.hint ?? (m.group >= 0 ? GROUPS[m.group].hint + ' Press a number to take a tool in hand.' : 'Press a number to open a group of tools. With nothing in hand, click a furnace, a workbench or a trader.'));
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
    this.folkN.set(`${g.dwarfs.length} / ${DWARF.max} dwarfs`);
    this.depth.set(`<span>deepest</span><b>${g.deepest}</b>`);
    for (const b of this.speedBtns) b.classList.toggle('on', Number(b.dataset.n) === l.speed);
    this.camBtn.disabled = !g.unlocked;
    this.camText.set(!g.unlocked ? `🔒 Go inside · ${Math.min(10, g.reach)}/10` : l.mode === 'orbit' ? 'Be the king <kbd>Tab</kbd>' : 'Camera <kbd>Tab</kbd>');
    this.camBtn.title = g.unlocked ? 'Change between the camera and the king, wherever he stands (Tab)' : 'Opens when the dwarfs have dug ten cells into the mountain';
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
      if (plan) this.gateNoteText.set(`Building the ${GATES[plan.level].name.toLowerCase()} · ${GATES[plan.level].cost.map(([k, n]) => `<b>${Math.min(n, plan.got[k])}</b>/${n} ${RES_KEY[k]}`).join(' · ')}`);
    }
    this.knockHead.textContent = g.gateLevel > 0 ? 'A knock at the gate' : 'A call at the cave mouth';
    this.gateText.set(g.gateShut ? 'Open the gate <kbd>G</kbd>' : 'Shut the gate <kbd>G</kbd>');
    const near = g.kingAtGate;
    this.gateBtn.classList.toggle('far', !near);
    this.gateBtn.title = near
      ? 'Shut the gate, or open it (G). The dwarfs push through it either way; daylight, the king, traders and raiders do not.'
      : 'The king has to be at the gate to shut it or open it (G).';
    this.keepText.set(g.gateKept ? 'Gate kept by night <kbd>K</kbd>' : 'Gate not kept <kbd>K</kbd>');
    this.keepBtn.classList.toggle('on', g.gateKept);
    // The hour: how far the day or the night has got.
    const night = g.night;
    const part = night ? (g.hour - DAY.light) / (1 - DAY.light) : g.hour / DAY.light;
    const left = Math.max(0, Math.ceil(((night ? 1 : DAY.light) - g.hour) * DAY.len / 60));
    this.clock.set(`<span title="${night ? `Night ${g.days + 1}: day breaks in about ${left} min` : `Day ${g.days + 1}: night falls in about ${left} min`}">${night ? '☾' : '☀'} ${night ? 'Night' : 'Day'} ${g.days + 1}<i style="--p:${Math.round(part * 100)}%"></i></span>`);
    this.cutBox.style.display = l.mode === 'orbit' ? 'inline-flex' : 'none';
    const cut = l.cut;
    this.cutText.set(cut === null ? 'Cut open <kbd>X</kbd>' : `Cut at ${cut - 1 - GROUND >= 0 ? '+' : '−'}${Math.abs(cut - 1 - GROUND)}`);
    const step = this.nextStep(g);
    this.guideText.set(step);
    this.guide.classList.toggle('hide', !step || this.titleOpen);
    const baffled = g.baffled, lacking = g.lacking;
    this.warn.classList.toggle('hide', baffled === 0 && lacking === 0);
    if (lacking !== 0) {
      const names: string[] = [];
      for (let k = 0; k < R_COUNT; k++) if (lacking & (1 << k)) names.push(RES_NAME[k].toLowerCase());
      const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
      this.warnText.set(`What is planned waits for ${list}: there is not enough of it.`);
    } else if (baffled > 0) this.warnText.set(`${baffled} ${baffled === 1 ? 'dwarf finds' : 'dwarfs find'} no way to what is marked or planned. They reach only a cell from where they stand, and two up: give them steps, a ladder (4, then 3), or a way round.`);
    this.knock.classList.toggle('hide', !g.knocking);
    if (g.knocking && g.visitor) this.knockText.set(`<b>${g.visitor.name}</b> has come up the road and asks to join you.`);
    for (const [q, b] of this.qBtns) b.classList.toggle('on', q === l.quality);
    this.soundBtn.textContent = l.sound ? 'Sound: on' : 'Sound: off';
    this.lampBtn.textContent = l.lamp ? 'Your lantern: lit' : 'Your lantern: out';
    if (!this.menu.classList.contains('hide')) this.fps.set(`${Math.round(l.fps)} frames a second`);
    if (!this.folk.classList.contains('hide')) {
      this.folkList.set(g.dwarfs.map((d) => `<div><b>${d.name}</b><span>${g.describe(d)}${d.load > 0 ? ' · carrying ' + d.load : ''}</span></div>`).join(''));
    }
    if (!this.bench.classList.contains('hide')) {
      if (!g.has(this.benchAt)) this.bench.classList.add('hide');
      RECIPES.forEach((r, i) => {
        if (r.at !== this.benchAt) return;
        const want = g.craftWant(i), asked = g.orders[r.out];
        const on = ARMSK.indexOf(r.out);
        this.benchRows[i].set(
          `<b>${g.total[r.out]}</b> in store${on >= 0 && racked[on] > 0 ? ` · <b>${racked[on]}</b> on the racks` : ''}${want > 0 ? ` · <em>${want}</em> to make` : ''}${asked > 0 && on < 0 ? ` (${asked} asked for)` : ''}`,
        );
      });
    }
    if (!this.rack.classList.contains('hide')) {
      const s = this.rackOf;
      if (!s || g.structs.get(s.id) !== s || !s.built || s.remove) this.closePanel();
      else {
        const res = (k: number, n: number, of: number): string => `<span class="res${n === 0 ? ' none' : ''}"><i style="background:${RES_COLOUR[k]}"></i><b>${n}</b>${of > 0 ? `/${of}` : ''} ${SHORT[k]}</span>`;
        const kings = s.kind === 'kingrack';
        let racks = 0;
        for (const r of g.structs.values()) if (r.kind === 'rack' && r.built) racks++;
        this.rackHold.set(
          (kings
            ? `<div class="row"><em>The king's own</em>${ARMSK.map((k, i) => res(k, s.arms[i], ARMS.kingRack)).join('')}</div>` +
              (racks > 0 ? `<div class="row"><em>On the ${racks === 1 ? 'weapon rack' : `${racks} weapon racks`}</em>${ARMSK.map((k, i) => res(k, racked[i], ARMS.rack * racks)).join('')}</div>` : '')
            : `<div class="row"><em>On this rack</em>${ARMSK.map((k, i) => res(k, s.arms[i], ARMS.rack)).join('')}</div>` +
              (racks > 1 ? `<div class="row"><em>On all ${racks} racks</em>${ARMSK.map((k, i) => res(k, racked[i], ARMS.rack * racks)).join('')}</div>` : '')) +
            `<div class="row"><em>In the stores</em>${ARMSK.map((k) => res(k, g.total[k], 0)).join('')}</div>`,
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
        const setsSaid = sets === 0 ? 'no full set stands' : sets === 1 ? 'one full set stands' : `${sets} full sets stand`;
        // He takes an even number with him: the front rank of the block is one longer than the rear, with him in it.
        const would = Math.min(sets, folk) & ~1;
        const lacks = ['armour', 'a shield', 'a spear'].filter((_, i) => !kr || kr.arms[i] < 1);
        this.rackSay.set(
          `<span class="who">${
            g.muster
              ? armed >= folk
                ? '<b class="lit">Under arms.</b> Every dwarf has its armour, its shield and its spear.'
                : `<b class="lit">Under arms.</b> ${armed} ${armed === 1 ? 'dwarf goes' : 'dwarfs go'} armed with the king; ${setsSaid} on the racks.`
              : armed > 0
                ? `At ease: ${armed} ${armed === 1 ? 'dwarf is' : 'dwarfs are'} bringing ${armed === 1 ? 'its' : 'their'} arms back to the racks.`
                : !kr
                  ? `At ease: nobody is armed, and ${setsSaid} on the racks. There is no king's rack: the call to arms is given at one — <em>Arms</em> <kbd>7</kbd>, then <kbd>3</kbd>.`
                  : lacks.length > 0
                    ? `At ease. The king's rack wants ${lacks.length === 3 ? 'armour, a shield and a spear' : lacks.join(' and ')} before the call can be given: the armourer makes them, and they are brought here first.`
                    : kings
                      ? `At ease. The king's set stands ready, and ${setsSaid} on the weapon racks: ${would === 0 ? 'he would go alone' : `${would} dwarfs would go with him`}.`
                      : `At ease: nobody is armed, and ${setsSaid} on the racks. The call to arms is given at the king's rack.`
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
          !s.on
            ? `<span class="who">${mint ? 'Stopped: nothing is struck.' : 'Banked: the fire is covered, and nothing is burnt.'}</span>`
            : s.lit
              ? mint
                ? `<span class="who"><b class="lit">Striking.</b> A coin a second: ${left} more of the nugget in hand.</span>`
                : `<span class="who"><b class="lit">Burning.</b> ${ONE[s.kind]} in ${left} s.</span>`
              : s.made >= def.plate
                ? `<span class="who">${mint ? 'Its chest is full' : 'Lit, but its plate is full'}: it waits to be cleared.</span>`
                : `<span class="who">${mint ? 'Ready' : 'Lit'}, and waiting for ${lacks}.</span>`,
        );
        this.forgeFire[0].classList.toggle('on', s.on);
        this.forgeFire[1].classList.toggle('on', !s.on);
        const res = (k: number, n: number, of: number): string => `<span class="res${n === 0 ? ' none' : ''}"><i style="background:${RES_COLOUR[k]}"></i><b>${n}</b>${of > 0 ? `/${of}` : ''} ${SHORT[k]}</span>`;
        this.forgeHold.set(
          `<div class="row"><em>In it</em>${mint ? '' : res(R_COAL, s.coal, FURNACE_CFG.hopper)}${res(def.in, s.held, def.hold)}</div>` +
            `<div class="row"><em>${mint ? 'In its chest' : 'On its plate'}</em>${res(def.out, s.made, 0)}</div>`,
        );
      }
    }
    if (!this.trade.classList.contains('hide')) {
      const who = g.traders.find((t) => t.id === this.tradeWith && !t.raid);
      const here = !!who && who.state === 1;
      const d = who ? TRADES[who.deal] : null;
      this.tradeHave.set(
        (d ? [d.give, d.get] : [R_GOLD]).map((k) => `<span class="res"><i style="background:${RES_COLOUR[k]}"></i><b>${g.total[k]}</b> ${SHORT[k]}</span>`).join('') +
          `<div class="who">${here ? `It stays ${Math.max(1, Math.ceil(who.t / 60))} min more.` : 'This trader has packed up.'}</div>`,
      );
      TRADES.forEach((t, i) => {
        const can = here && who.deal === i && g.spare(t.give) >= t.n;
        for (const b of this.tradeRows[i]) b.disabled = !can;
      });
    }
  }
}
