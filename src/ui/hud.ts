// What is written on the screen: the stores, the tools, what to do next, who is at the gate, and what the
// dwarfs say to their king.
import './hud.css';
import type { Quality } from '../render/stage';
import { FINE, RES_NAME, R_ARMOUR, R_COAL, R_COUNT, R_GOLD, R_GOLD_ORE, R_IRON, R_LADDER, R_LANTERN, R_MEAD, R_NUGGET, R_ORE, R_ROCK, R_SHIELD, R_SPEAR, R_STONE, R_TORCH, R_WOOD } from '../sim/blocks';
import { ARMS, DAY, DWARF, GATE, GATES, GROUND, HALLS, MERCHANT, RECIPES, STRUCTS, TRADES, WAR, pieceCost } from '../sim/config';
import { sayAll, type Game, type Struct, type Trader } from '../sim/game';
import { GROUP_ICON, ICON, RES_ICON, SUB_ICON, TOOL_ICON } from './icons';
import { GROUPS, hallOf, isSub, toolKeys, type Marker, type ToolDef, type ToolId } from './marker';

/** The keys that take a tool in hand, as they are shown. */
const keysOf = (id: ToolId): string => toolKeys(id).map((n) => `<kbd>${n}</kbd>`).join('');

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
  /** Looking on from above, trees between the eye and what the mouse points at are seen through. */
  seeThrough: boolean;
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
  setSeeThrough(on: boolean): void;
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
  /** Not something said, but a count shown over a thing: 'coins', over the treasury chest. */
  kind?: 'coins';
}

/** What is counted at the top of the screen from the first: the ores and what comes of them side by side, and the coin beside the wood. */
const RAW = [R_ROCK, R_STONE, R_COAL, R_ORE, R_IRON, R_GOLD_ORE, R_NUGGET, R_WOOD, R_GOLD, R_MEAD];
const MADE = [R_TORCH, R_LANTERN, R_LADDER];
/** What is not counted at the top of the screen: lights, ladders and arms. Each is shown there only while what is planned waits for it. */
const QUIET = new Set([R_TORCH, R_LANTERN, R_LADDER, R_ARMOUR, R_SHIELD, R_SPEAR]);
/** Arms: what of them is in the stores and on the racks together. */
const ARMSK = [R_ARMOUR, R_SHIELD, R_SPEAR];
/** What is said over each of the two benches. */
const BENCH_HEAD: Record<'bench' | 'smithy', [string, string]> = {
  bench: ['Workbench', 'The dwarfs make what plans call for by themselves. Ask here for more, to keep in the stores.'],
  smithy: ["Armourer's bench", 'Heavy armour, great shields and spears, made to order of iron and wood. A weapon rack keeps them, and from the rack the dwarfs take them up.'],
};
const SHORT = ['rock', 'coal', 'ore', 'iron', 'coins', 'wood', 'torches', 'lanterns', 'ladders', 'stone', 'gold ore', 'nuggets', 'armour', 'shields', 'spears', 'mead'];
/** What a furnace turns out, as it is said of the one in hand. */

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
  if (hallOf(t.id)) {
    // What the hall wants; or how far it has got, while it is being built. One that stands costs nothing more.
    const level = hallOf(t.id), plan = g.hallPlan;
    if (g.market && g.market.level >= level) return '<i>stands</i>';
    if (plan && plan.level === level) return HALLS[level].cost.map(([k, n]) => resHtml(k, Math.min(n, plan.got[k]), n)).join('');
    return costOf(HALLS[level].cost);
  }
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
<kbd>Q</kbd><kbd>E</kbd> turn · middle-drag slide · wheel zoom<br>
from above: left-drag turns, right-click marks and sends the king<br>
as the king: left-click marks and digs, right-click steps back<br>
<kbd>Tab</kbd> king or camera · <kbd>Esc</kbd> this menu · <kbd>L</kbd> lantern<br>
<kbd>1</kbd>–<kbd>9</kbd> tools, and the menus within · <kbd>§</kbd> or right-click one step back · <kbd>Esc</kbd> all the way back<br>
with no menu open, a click works things: a door, a furnace, the chest, a tree<br>
with a menu open and no tool: click an order of it to cancel it · <kbd>Shift</kbd>-click the whole<br>
and click what was built from it to take it down<br>
drag, then wheel or <kbd>↑</kbd><kbd>↓</kbd> for depth, then click or <kbd>Enter</kbd><br>
<kbd>G</kbd> gate · <kbd>K</kbd> keep it by night<br>
under arms: <kbd>1</kbd> shield wall · <kbd>2</kbd> shield line · <kbd>Space</kbd> thrust, held to go on<br>
from above, right-click sends them: press and pull to turn them · left-click takes it back<br>
<kbd>Enter</kbd> closes a message<br>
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
  private readonly boss: HTMLElement;
  private readonly bossBtn: HTMLButtonElement;
  private readonly bossDoes: Text;
  private readonly bossHave: Text;
  private readonly bossLeft: Text[] = [];
  private readonly bossDone: Text[] = [];
  private readonly bossRows: HTMLButtonElement[][] = [];
  private lastHall = '';
  private readonly gateNoteText: Text;
  private readonly knockHead: HTMLElement;
  private lastGate = '';
  private readonly clock: Text;
  private readonly look: HTMLElement;
  private readonly cutBox: HTMLElement;
  private readonly cutText: Text;
  private readonly speedBtns: HTMLButtonElement[] = [];
  private readonly toolRows: HTMLElement;
  /** The shields are to go up as the wall or as the single line - or down, if that is how they are up. */
  onShields: ((line: boolean) => void) | null = null;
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
  /** How many dwarfs the king takes with him: the number, and the two buttons that change it. */
  private rackN!: Text;
  private rackStep!: HTMLElement;
  /** Word of a band on its way: what is shown of it, and what waits to be shown after it. */
  private readonly word: HTMLElement;
  private readonly wordText: Text;
  private readonly words: { of: 'raiders' | 'goblins'; secs: number; side: number }[] = [];
  /** Top right, a band that is on its way or here: the box, its bar, its number - and when it was last seen to have any left. */
  private readonly threat: Record<string, { box: HTMLElement; bar: HTMLElement; n: Text; here: boolean; gone: number }> = {};
  private rackTitle!: HTMLElement;
  private rackLine!: HTMLElement;
  private readonly armsBox: HTMLElement;
  private readonly trade: HTMLElement;
  private readonly tradeRows: HTMLButtonElement[][] = [];
  private readonly tradeLines: HTMLElement[] = [];
  private readonly tradeAsked: Text[] = [];
  private readonly tradeTitle: Text;
  private readonly tradeHead: HTMLElement;
  /** The trader the panel is open for: its number. */
  private tradeWith = -1;
  private readonly tradeHave: Text;
  private readonly tradeSay: Text;
  private readonly resBox: HTMLElement[] = [];
  private seenMead = false;
  /** What was short when the counts were last looked at: a bit for each kind. */
  private lastShort = 0;
  private seeBox!: HTMLInputElement;
  private readonly says: HTMLElement;
  private readonly bubbles = new Map<number, { e: HTMLElement; text: string }>();
  private readonly meters = new Map<number, { e: HTMLElement; fill: HTMLElement; part: number }>();
  private readonly blows = new Map<number, HTMLElement>();
  private title: HTMLElement | null = null;
  private slow = 0;
  private lastTool: ToolId | null = null;
  private lastGroup = -2;
  private lastSub = -1;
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
      if (QUIET.has(k)) r.classList.add('quiet', 'hide');
      into.append(r);
      this.res[k] = new Text(n);
      this.resBox[k] = r;
    };
    const stores = el('div', 'p');
    for (const k of RAW) store(k, stores);
    this.made = el('div', 'p hide');
    this.made.title = 'Made at the workbench: what is planned waits for these';
    for (const k of MADE) store(k, this.made);
    this.armsBox = el('div', 'p hide');
    this.armsBox.title = 'Arms: what is planned waits for these';
    for (const k of ARMSK) store(k, this.armsBox);
    top.append(stores, this.made, this.armsBox);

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
    view.append(this.camBtn, this.cutBox);
    for (const who of ['raiders', 'goblins']) {
      const box = el('div', 'p threat hide');
      const pic = el('span');
      pic.innerHTML = who === 'raiders' ? ICON.bandit : ICON.goblin;
      const track = el('span', 'track'), bar = el('i');
      track.append(bar);
      const n = el('b');
      box.append(pic, track, n);
      right.append(box);
      this.threat[who] = { box, bar, n: new Text(n), here: false, gone: -1e9 };
    }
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

    // Word has come of a band on its way: it stays until it has been read.
    this.word = el('div', 'p hide');
    this.word.id = 'word';
    const wp = el('p');
    this.wordText = new Text(wp, true);
    const wrow = el('div', 'row');
    const ok = el('button', 'on');
    ok.append('Close ', el('kbd', '', 'Enter'));
    ok.onclick = () => {
      link.press();
      this.closeWord();
    };
    wrow.append(ok);
    this.word.append(el('h3', '', 'A message'), wp, wrow);
    root.append(this.word);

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
      what.append(el('b', '', 'Dwarfs with the king'));
      // How many go with him: said here, before the call or after it.
      const step = (this.rackStep = el('span', 'btns step'));
      step.title = 'How many dwarfs go armed with the king: those he calls drop their work and go for their sets at once. None, and he goes alone. An even number fills both ranks of the shield wall.';
      const less = el('button', '', '−'), more = el('button', '', '+');
      const n = el('b', 'n');
      this.rackN = new Text(n);
      const change = (by: number): void => {
        link.press();
        const g = link.game, folk = g.dwarfs.filter((d) => !d.visitor).length;
        const now = Math.min(g.bandSize, folk) + by;
        // (All of them is all of them, whoever joins later.)
        g.setBand(now >= folk ? WAR.all : Math.max(0, now));
        this.slow = 0;
      };
      less.onclick = (e) => change(e.shiftKey ? -5 : -1);
      more.onclick = (e) => change(e.shiftKey ? 5 : 1);
      step.append(less, n, more);
      const btns = el('span', 'btns');
      // The two things that can be said here: to arms, and at ease.
      for (const on of [true, false]) {
        const b = el('button', '', on ? 'Call to arms' : 'At ease');
        b.title = on
          ? 'The king takes his armour, his shield and his spear from this rack, and as many dwarfs as he has said drop their work and go to the weapon racks for theirs'
          : 'The king lays his arms by here, and each dwarf under arms carries its own back to a rack';
        b.onclick = () => {
          link.press();
          const why = link.game.setMuster(on, link.game.bandSize);
          if (why) this.toast(why, 'bad', 7);
          this.slow = 0;
        };
        this.rackBtns.push(b);
        btns.append(b);
      }
      line.append(what, step, btns);
      this.rack.append(line);
      this.rackLine = line;
    }
    const rSay = el('div', 'have');
    this.rackSay = new Text(rSay, true);
    this.rack.append(rSay);
    root.append(this.rack);

    // The market: what the traders give and take.
    this.trade = el('div', 'p panel hide');
    this.trade.id = 'trade';
    const tHead = this.panelHead('Trader', '');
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
      // How many times it is ordered, and how much of it has been carried over so far.
      const asked = el('span', 'asked');
      this.tradeAsked.push(new Text(asked));
      for (const [text, n] of [['−', -1], ['+1', 1], ['+5', 5]] as const) {
        const b = el('button', '', text);
        b.title = n < 0 ? 'Take one back' : `Order ${n} more: the dwarfs carry it over`;
        b.onclick = () => {
          link.press();
          if (n < 0) {
            const back = link.game.untrade(this.tradeWith, i, 1);
            this.tradeSay.set(back > 0 ? 'Taken back.' : '');
          } else {
            const r = link.game.trade(this.tradeWith, i, n);
            this.tradeSay.set(r.done > 0 ? `Ordered: ${t.n * r.done} ${SHORT[t.give]} for ${t.m * r.done} ${SHORT[t.get]}. The dwarfs carry it over.${r.why ? ' ' + r.why + '.' : ''}` : r.why);
          }
          this.slow = 0;
        };
        row.push(b);
        btns.append(b);
      }
      this.tradeRows.push(row);
      this.tradeLines.push(line);
      line.append(what, asked, btns);
      this.trade.append(line);
    });
    const say = el('div', 'say');
    this.tradeSay = new Text(say);
    this.trade.append(say);
    root.append(this.trade);

    // The manager of the market: what he is to buy and sell, by and by, with whoever comes.
    this.boss = el('div', 'p panel hide');
    this.boss.id = 'boss';
    const oHead = this.panelHead('Market manager', 'He sees to these orders by himself, with whatever merchants there are: he carries the goods over, as much as the stores can cover, and brings back what is paid. No other dwarf helps him.');
    this.boss.append(oHead);
    const duty = el('div', 'line duty');
    const dWhat = el('div', 'what');
    this.bossDoes = new Text(dWhat, true);
    this.bossBtn = el('button');
    this.bossBtn.onclick = () => {
      link.press();
      const m = link.game.market;
      if (m) link.game.setManager(!m.on);
      this.slow = 0;
    };
    duty.append(dWhat, this.bossBtn);
    const bHave = el('div', 'have');
    this.bossHave = new Text(bHave, true);
    this.boss.append(duty, bHave);
    TRADES.forEach((t, i) => {
      const line = el('div', 'line');
      const what = el('div', 'what');
      what.innerHTML = `${resHtml(t.give, t.n)}<span class="arrow">→</span>${resHtml(t.get, t.m)}`;
      const state = el('span', 'state');
      state.title = 'How many times it has been done';
      const btns = el('span', 'btns step');
      const n = el('span', 'n');
      this.bossLeft.push(new Text(n));
      this.bossDone.push(new Text(state));
      const row: HTMLButtonElement[] = [];
      for (const by of [-10, -1, 0, 1, 10, 100]) {
        if (by === 0) {
          btns.append(n);
          continue;
        }
        const b = el('button', '', by < 0 ? `−${-by}` : `+${by}`);
        b.title = by < 0 ? `${-by} fewer` : `${by} more`;
        b.onclick = () => {
          link.press();
          link.game.orderMore(i, by);
          this.slow = 0;
        };
        row.push(b);
        btns.append(b);
      }
      const ever = el('button', '', '∞');
      ever.title = 'For always: as often as there is somebody to trade with, and the stores allow it';
      ever.onclick = () => {
        link.press();
        link.game.orderAlways(i, link.game.orderLeft(i) >= 0);
        this.slow = 0;
      };
      row.push(ever);
      btns.append(ever);
      this.bossRows.push(row);
      line.append(what, state, btns);
      this.boss.append(line);
    });
    root.append(this.boss);

    // Settings and help.
    this.menu = el('div', 'p hide');
    this.menu.id = 'menu';
    const mHead = el('div', 'head');
    const mClose = el('button', 'x', '✕');
    mClose.title = 'Back to the game (Esc)';
    mClose.onclick = () => {
      link.press();
      this.closeMenu();
    };
    mHead.append(el('h3', '', 'Dragon-sickness'), el('kbd', '', 'Esc'), mClose);
    this.menu.append(mHead);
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
    const seeRow = el('label', 'set check');
    seeRow.title = 'Looking on from above: trees between the eye and what the mouse points at are seen through - a window that goes with the mouse';
    this.seeBox = el('input');
    this.seeBox.type = 'checkbox';
    this.seeBox.checked = link.seeThrough;
    this.seeBox.onchange = () => {
      link.press();
      link.setSeeThrough(this.seeBox.checked);
      this.seeBox.blur();
    };
    seeRow.append(this.seeBox, el('span', '', 'See through trees at the mouse'));
    this.menu.append(seeRow);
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
    this.menu.append(el('p', 'note', 'Looking on from above, the left and the right button change places: the left turns the camera, the right marks, clicks and sends the king.'));
    // (The menu is two columns wide where there is the room: the settings in the first, the game and the keys in the second.)
    this.menu.append(el('h4', 'col', 'Game'));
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
    const keysBody = el('p');
    keysBody.innerHTML = KEYS_HELP;
    this.menu.append(el('h4', '', 'Keys'), keysBody);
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

  private panelHead(title: string, about: string): HTMLElement {
    const head = el('div', 'head');
    const close = el('button', 'x', '✕');
    close.title = 'Close (Esc)';
    close.onclick = () => {
      this.link.press();
      this.closePanel();
    };
    const h = el('h3', '', title);
    head.append(h);
    // (There is no taking it down from here: that is done in the menu it was built from.)
    head.append(close);
    h.title = about;
    const wrap = el('div');
    wrap.append(head);
    return wrap;
  }

  /** The tools as they are to be shown now: the groups, or the tools of the open group - or of the smaller menu open in it - under a way back. */
  private drawTools(group: number, sub: number): void {
    const rows = this.toolRows;
    rows.replaceChildren();
    this.toolBtns.clear();
    const m = this.link.marker;
    const game = this.link.game;
    if (game.kingArmed) {
      // Under arms there is no work to mark: in place of the tools, the shields - the two ways they go up.
      const orders: [string, string, boolean, string][] = [
        ['1', 'Shield wall', false, 'The shield wall (1, or V): two ranks, the front rank down behind its shields and the rear rank\'s shields over them. The same again puts the shields down.'],
        ['2', 'Shield line', true, 'The shield line (2): a single rank, bent like a bow, each behind its own shield. The same again puts the shields down.'],
      ];
      for (const [key, label, line, hint] of orders) {
        const on = game.wall && game.line === line;
        const b = el('button', on ? 'shield on' : 'shield');
        const name = el('span');
        name.innerHTML = `${GROUP_ICON[3]}${label}`;
        b.append(el('kbd', '', key), name);
        b.title = `${hint}\nUp, they stand and go slowly, and a blow from in front does next to nothing. They thrust on a click - before the shields, or anywhere as the king - the ranks in turn; hold it, and they go on. Down, they march.`;
        b.onclick = () => {
          this.link.press();
          this.onShields?.(line);
        };
        rows.append(b);
      }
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
    const open = sub >= 0 ? g.tools[sub] : null;
    const menu = open && isSub(open) ? open : null;
    const back = el('button', 'back');
    const backName = el('span');
    backName.innerHTML = `${GROUP_ICON[group]}${g.name}${menu ? ` · ${menu.name}` : ''}`;
    back.append(el('kbd', '', '§'), backName);
    back.title = `Back to ${menu ? g.name : 'the groups'}. § or a right-click takes one step back; Esc goes all the way back.\nWith nothing in hand here, a click takes back an order of this group, or takes down what was built from it.`;
    back.onclick = () => {
      this.link.press();
      if (menu) this.link.marker.openSub(-1);
      else this.link.marker.openGroup(-1);
    };
    rows.append(back);
    (menu ? menu.tools : g.tools).forEach((t, i) => {
      const b = el('button');
      const name = el('span');
      // (There are keys for the first nine of a group; the rest are clicked.)
      const key = el('kbd', i < 9 ? '' : 'none', i < 9 ? String(i + 1) : '·');
      if (isSub(t)) {
        // A smaller menu: it is opened, and what is in it is said.
        name.innerHTML = SUB_ICON[t.sub] ?? '';
        name.append(`${t.name} ▸`);
        b.append(key, name);
        b.title = `${t.hint}\n${t.tools.map((x) => x.name).join(' · ')}`;
        b.onclick = () => {
          this.link.press();
          this.link.marker.openSub(i);
        };
        rows.append(b);
        return;
      }
      name.innerHTML = TOOL_ICON[t.id] ?? '';
      name.append(t.name);
      b.append(key, name);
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
    if (g.material && !menu) {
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
  /** Word has come of a band on its way: it is shown, and stays until it is closed - one after another, if there are two. */
  say(of: 'raiders' | 'goblins', secs: number, side = -1): void {
    this.words.push({ of, secs, side });
    if (this.words.length === 1) this.showWord();
  }

  private showWord(): void {
    const w = this.words[0];
    this.word.classList.toggle('hide', !w);
    if (!w) return;
    const when = w.secs >= 90 ? `about ${Math.round(w.secs / 60)} minutes` : 'a moment';
    const where = w.side < 0 ? '' : w.side ? ', east of the gate' : ', west of the gate';
    this.wordText.set(
      w.of === 'goblins'
        ? `${ICON.goblin}<b>Goblins</b> have been seen in the nearby forest, heading this way.<i>They have lit a fire among the trees${where}, and set out from it in ${when}.</i>`
        : `${ICON.bandit}Word has come of a <b>bandit camp</b> in the forest close by.<i>Their fire burns among the trees${where}: they set out from it in ${when}.</i>`,
    );
  }

  /** The message that is shown is closed. Says whether there was one. */
  closeWord(): boolean {
    if (this.words.length === 0) return false;
    this.words.shift();
    this.showWord();
    return true;
  }

  /** Another game is begun or read back: what was said in the last one is not shown in this. */
  clearWords(): void {
    this.words.length = 0;
    this.showWord();
    for (const v of Object.values(this.threat)) v.here = false;
  }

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
        b = { e: el('div', s.kind ? `bubble ${s.kind}` : 'bubble'), text: '' };
        this.says.append(b.e);
        this.bubbles.set(s.id, b);
      }
      if (b.text !== s.text) {
        b.text = s.text;
        if (s.kind === 'coins') b.e.innerHTML = `${RES_ICON[R_GOLD]}<b>${s.text}</b>`;
        else b.e.textContent = s.text;
      }
      b.e.style.transform = `translate(${Math.round(s.x)}px, ${Math.round(s.y)}px) translate(-50%, -100%)`;
    }
    for (const [id, b] of this.bubbles) {
      if (seen.has(id)) continue;
      b.e.remove();
      this.bubbles.delete(id);
    }
  }

  /** What each blow did, as a number that rises from whoever had it and fades: `age` from nought to one. */
  hits(list: readonly { id: number; x: number; y: number; text: string; who: string; age: number }[]): void {
    if (list.length === 0 && this.blows.size === 0) return;
    const seen = new Set<number>();
    for (const s of list) {
      seen.add(s.id);
      let e = this.blows.get(s.id);
      if (!e) {
        e = el('div', `hit ${s.who}`, s.text);
        this.says.append(e);
        this.blows.set(s.id, e);
      }
      // (Large as it lands, and then as large as it stays.)
      const size = s.age < 0.12 ? 1.5 - 0.5 * (s.age / 0.12) : 1;
      e.style.opacity = String(s.age < 0.6 ? 1 : Math.max(0, (1 - s.age) / 0.4));
      e.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) translate(-50%, -50%) scale(${size.toFixed(2)})`;
    }
    for (const [id, e] of this.blows) {
      if (seen.has(id)) continue;
      e.remove();
      this.blows.delete(id);
    }
  }

  /** How far along a piece of work is, as a small bar over it: `part` from nought to one. */
  bars(list: readonly { id: number; x: number; y: number; part: number; kind?: string; text?: string }[]): void {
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
      if (s.text !== undefined && b.e.dataset.n !== s.text) b.e.dataset.n = s.text;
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
      ? "The king's own armour, shield and spear stand here: the dwarfs bring them first of all that is made. Here, and nowhere else, the call to arms is given. He takes as many dwarfs with him - as many as there are sets for on the weapon racks. Under arms they do no work: they follow the king."
      : "What is made at the armourer's bench is carried here: armour, shields and spears for the dwarfs who are called to arms. The call is given at the king's rack.";
    this.rackHold.set('');
    this.rackSay.set('');
    this.rack.classList.remove('hide');
    this.slow = 0;
  }

  /** Trade with one of the valley folk: the king says what is to be sold and bought, and the dwarfs carry it. */
  openTrade(t: Trader): void {
    this.closePanel();
    this.tradeWith = t.id;
    this.tradeTitle.set(t.lone ? 'Merchant' : 'Trader');
    this.tradeHead.title =
      `Say what to sell and what to buy. A dwarf carries the goods over - or the gold out of the treasury chest - and brings back what is paid: gold in a bag, straight to the chest. A merchant buys for ${MERCHANT.buys} gold and sells for ${MERCHANT.sells} gold, and then goes home.`;
    this.trade.classList.remove('hide');
    this.tradeSay.set('');
    this.slow = 0;
  }

  /** The manager of the market: what he is to see to, and whether there is to be one. */
  openBoss(): void {
    this.closePanel();
    this.boss.classList.remove('hide');
    this.slow = 0;
  }

  /** Shut whichever of them is open. False if none was. */
  closePanel(): boolean {
    const open = this.panelOpen;
    this.bench.classList.add('hide');
    this.trade.classList.add('hide');
    this.rack.classList.add('hide');
    this.boss.classList.add('hide');
    this.rackOf = null;
    this.panelOf = null;
    return open;
  }

  /** The main menu: picture, sound, mouse, game and keys. Esc opens it when there is nothing else for Esc to put away. */
  get menuOpen(): boolean {
    return !this.menu.classList.contains('hide');
  }

  openMenu(): void {
    this.folk.classList.add('hide');
    this.menu.classList.remove('hide');
    this.slow = 0;
  }

  /** Shut it. False if it was not open. */
  closeMenu(): boolean {
    if (!this.menuOpen) return false;
    this.menu.classList.add('hide');
    (document.activeElement as HTMLElement | null)?.blur?.();
    return true;
  }

  get panelOpen(): boolean {
    return !this.bench.classList.contains('hide') || !this.trade.classList.contains('hide') || !this.rack.classList.contains('hide') || !this.boss.classList.contains('hide');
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
    if (g.dug === 0 && g.world.dig.total === 0) return `${keysOf('dig')} drag across the rock in the cave · scroll · click`;
    if (!g.unlocked) return `Digging · <em>${Math.min(10, g.reach)}/10</em>`;
    // (Not while the king is abroad: then the camera does not go in at the way in, and Tab walks him home.)
    if (!l.seenInside && !g.kingAbroad) return '<kbd>Tab</kbd> go inside as the king';
    if (g.dug > 40 && g.piles.size === 0 && !built('yard')) return `Stockpile ${keysOf('yard')}`;
    if (g.lights.size === 0 && g.builds.size === 0 && g.total[R_TORCH] > 0) return `Torch ${keysOf('torch')} on a wall`;
    // A door for the hole: the first of the gates. It is said for a while, and then left to the player.
    if (g.gateLevel === 0 && !g.gatePlan && g.dug > 60 && g.dug < 500) return `${GATES[1].name} ${keysOf('gate')} ${costOf(GATES[1].cost)}`;
    if (!built('bench') && g.dug > 90) return `Workbench ${keysOf('bench')}`;
    if (!built('furnace') && g.total[R_ORE] > 0) return `Iron furnace ${keysOf('furnace')}`;
    if (!built('goldforge') && g.total[R_GOLD_ORE] > 0) return `Gold furnace ${keysOf('goldforge')} · room 4 × 4 × 8`;
    if (!built('smithy') && g.has('furnace') && g.total[R_IRON] >= 14 && g.dwarfs.length >= 8) return `Armourer's bench ${keysOf('smithy')}`;
    if (!built('rack') && g.total[R_ARMOUR] + g.total[R_SHIELD] + g.total[R_SPEAR] > 0) return `Weapon rack ${keysOf('rack')}`;
    if (built('rack') && !built('kingrack') && !g.muster) return `King's rack ${keysOf('kingrack')}`;
    if (!built('mint') && g.total[R_NUGGET] > 0) return `Mint ${keysOf('mint')}`;
    if (g.hoards.length > 0 && g.hoarded >= 1000 && !built('door') && !built('ingate') && !built('irongate')) return `Shut the gold in: wooden gate ${keysOf('ingate')} · metal gate ${keysOf('irongate')}`;
    if (!built('meet') && g.dug > 60 && g.idlers >= 2 && g.total[R_WOOD] >= 2 && ![...g.structs.values()].some((s) => s.kind === 'meet')) return `Mead barrel ${keysOf('meet')}`;
    if (g.total[R_WOOD] < 4 && g.felled === 0 && g.fells.size === 0 && g.dug > 120) return 'Click a tree to chop it down';
    if (!g.market && g.total[R_ROCK] >= 150 && g.gateLevel < GATE.tall && !(g.gatePlan && g.gatePlan.level >= GATE.tall)) return `Traders need the ${GATES[GATE.tall].name.toLowerCase()} ${keysOf('gate')}`;
    if (!g.market && g.total[R_ROCK] >= 150) return `Market ${keysOf('market')} · hall 20 × 20 × 5`;
    if (g.market && g.market.open && !g.hallPlan && g.market.level === 1 && g.traded >= 3) return `${HALLS[2].name} ${keysOf('hall2')} ${costOf(HALLS[2].cost)}`;
    if (g.market && !g.hallPlan && g.market.level === 2 && g.traded >= 30) return `${HALLS[3].name} ${keysOf('hall3')} ${costOf(HALLS[3].cost)}`;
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
    this.look.classList.toggle('hide', !(l.mode === 'king' && !l.locked && l.canLock && !this.titleOpen && !this.panelOpen && !this.menuOpen));
    const arms = g.kingArmed ? (g.wall ? (g.line ? 3 : 2) : 1) : 0;
    if (m.group !== this.lastGroup || m.sub !== this.lastSub || m.fine !== this.lastFine || arms !== this.lastArms) {
      this.lastGroup = m.group;
      this.lastSub = m.sub;
      this.lastFine = m.fine;
      this.lastArms = arms;
      this.lastTool = null;
      this.drawTools(m.group, m.sub);
    }
    if (m.tool !== this.lastTool) {
      this.lastTool = m.tool;
      for (const [id, b] of this.toolBtns) b.classList.toggle('on', id === m.tool);
    }
    if (g.knocking) this.knockBar.style.width = `${Math.max(0, (g.knockTime / DWARF.knockWait) * 100)}%`;

    this.slow -= dt;
    if (this.slow > 0) return;
    this.slow = 0.2;
    // (Of the coins, those in the treasury: what lies at the mint or on the floor counts when a dwarf has carried it there.)
    for (let k = 0; k < R_COUNT; k++) this.res[k]?.set(String(k === R_GOLD ? g.coins : g.total[k]));
    // (Arms on the racks are counted at the bench and at the racks themselves.)
    const racked = g.racked();
    // What is planned and waits for something there is not enough of: that thing is marked red where it is counted.
    // Lights, ladders and arms are not counted here: each is shown, without its count, only while it is waited for.
    const short = g.lacking;
    if (short !== this.lastShort) {
      this.lastShort = short;
      for (let k = 0; k < R_COUNT; k++) {
        const box = this.resBox[k];
        if (!box) continue;
        const is = (short & (1 << k)) !== 0;
        box.classList.toggle('short', is);
        box.title = is ? `${RES_NAME[k]}: there is not enough for what is planned` : RES_NAME[k];
        if (QUIET.has(k)) box.classList.toggle('hide', !is);
      }
      this.made.classList.toggle('hide', !MADE.some((k) => short & (1 << k)));
      this.armsBox.classList.toggle('hide', !ARMSK.some((k) => short & (1 << k)));
    }
    // (Kegs of mead are counted once there has been one: and the cups in the casks are said with them.)
    const cups = g.meadCups;
    if (g.total[R_MEAD] > 0 || cups > 0) this.seenMead = true;
    const mead = this.resBox[R_MEAD];
    if (mead) {
      mead.classList.toggle('hide', !this.seenMead);
      mead.title = `Kegs of mead in the stores: ${g.total[R_MEAD]} · cups in the casks: ${cups}`;
    }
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
    // The hall the market is being built up into: what has come for it.
    const hall = g.hallPlan;
    const hallKey = `${g.market ? g.market.level : 0}:${hall ? hall.got.join(',') : ''}`;
    if (hallKey !== this.lastHall) {
      this.lastHall = hallKey;
      this.lastGroup = -2;
    }
    this.knockHead.textContent = g.gateLevel > 0 ? 'A knock at the gate' : 'A call at the cave';
    this.gateText.set(`${g.gateShut ? ICON.lock : ICON.unlock}<kbd>G</kbd>`);
    this.gateBtn.classList.toggle('on', g.gateShut);
    const near = g.kingAtGate;
    this.gateBtn.classList.toggle('far', !near);
    this.gateBtn.classList.toggle('broken', g.gateBroken || g.gateDown);
    this.gateBtn.title = (g.gateDown ? 'The old gate is down while the new one is built: the way stands open to all until it hangs. ' : g.gateBroken ? `The gate is broken: it hangs open until it is mended, for ${g.gateMendCost} wood. ` : g.gateShut ? 'The gate is shut. ' : 'The gate is open. ') + (near
      ? 'Shut the gate, or open it (G). The dwarfs push through it either way; daylight, the king, traders and bandits do not.'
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
    const baffled = g.baffled;
    this.warn.classList.toggle('hide', baffled === 0);
    if (baffled > 0) {
      this.warn.title = 'They reach only a cell from where they stand, and two up: give them steps, a ladder (Build), or a way round';
      this.warnText.set(`${ICON.folk}<b>${baffled}</b> cannot reach ${baffled === 1 ? 'its' : 'their'} work`);
    }
    this.knock.classList.toggle('hide', !g.knocking);
    if (g.knocking) {
      const v = g.visitors;
      this.knockText.set(v.length > 1 ? `<b>${v.length} dwarfs</b> ask to join you: ${sayAll(v.map((d) => d.name))}.` : `<b>${v[0]?.name ?? ''}</b> asks to join you.`);
    }
    // (A message stands clear of a knock at the gate.)
    this.word.classList.toggle('low', g.knocking);
    // A band on its way: how far the wait has got. Here: how many of it are left - and for a moment, that none is.
    const bands = g.threats(), nowMs = performance.now();
    for (const who of ['raiders', 'goblins']) {
      const t = bands.find((b) => b.who === who), v = this.threat[who];
      const name = who === 'raiders' ? 'Bandits' : 'Goblins';
      const where = t && t.side >= 0 ? (t.side ? 'east of the gate' : 'west of the gate') : '';
      if (t && t.left > 0) {
        v.here = true;
        v.gone = nowMs;
        v.n.set(String(t.left));
        v.box.title = `${name}: ${t.left} left${t.back ? ` · back by their fire${where ? ', ' + where : ''}` : ''}`;
      } else if (t) {
        v.here = false;
        v.bar.style.width = `${Math.round(t.part * 100)}%`;
        v.box.title = `${name} by their fire${where ? ', ' + where : ''}: they set out in about ${t.secs >= 90 ? `${Math.round(t.secs / 60)} min` : `${Math.max(1, Math.round(t.secs))} s`}`;
      } else if (v.here && nowMs - v.gone < 4000) {
        v.n.set('0');
        v.box.title = `${name}: none left`;
      } else v.here = false;
      v.box.classList.toggle('hide', !t && !v.here);
      v.box.classList.toggle('here', v.here);
    }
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
        this.rackStep.classList.toggle('hide', !kings);
        this.rackBtns[0].classList.toggle('on', g.muster);
        this.rackBtns[1].classList.toggle('on', !g.muster);
        this.rackBtns[0].disabled = !g.muster && !g.kingSet;
        const armed = g.armedCount, folk = g.dwarfs.filter((d) => !d.visitor).length;
        const sets = Math.min(racked[0], racked[1], racked[2]);
        // He takes as many as he has said, where there are sets for them.
        const said = Math.min(g.bandSize, folk);
        this.rackN.set(String(said));
        const would = Math.min(sets, said);
        const lacks = ['armour', 'shield', 'spear'].filter((_, i) => !kr || kr.arms[i] < 1);
        this.rackSay.set(
          `<span class="who">${
            g.muster && g.alone
              ? `<b class="lit">The king under arms, alone</b>${armed > 0 ? ` · ${armed} bringing arms back` : ''}`
              : g.muster
              ? `<b class="lit">Under arms</b> · ${armed >= said ? `${armed} armed` : `${armed} of ${said} armed${sets === 0 ? ' · no set left' : ''}`}`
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
    if (!this.boss.classList.contains('hide')) {
      const m = g.market;
      if (!m || m.level < 2) this.closePanel();
      else {
        const k = g.keeperOf(m);
        this.bossDoes.set(!m.on ? '<em class="off">Off duty</em>' : k ? `<b>${k.name}</b> · ${g.describe(k)}` : 'Waiting for a dwarf who is free');
        this.bossBtn.textContent = m.on ? 'Let go' : 'Put to work';
        this.bossBtn.title = m.on ? 'The dwarf goes back to other work; the orders are kept' : 'One dwarf keeps the desk full time, and sees to the orders';
        this.bossHave.set([R_STONE, R_COAL, R_IRON, R_GOLD, R_WOOD, R_MEAD].map((r) => resHtml(r, r === R_GOLD ? g.coins : g.total[r])).join(''));
        TRADES.forEach((_, i) => {
          const left = g.orderLeft(i), row = this.bossRows[i];
          this.bossLeft[i].set(left < 0 ? '∞' : String(left));
          this.bossDone[i].set(m.dealt[i] > 0 ? `done ${m.dealt[i]}` : '');
          row[0].disabled = row[1].disabled = left === 0;
          row[row.length - 1].classList.toggle('on', left < 0);
        });
      }
    }
    if (!this.trade.classList.contains('hide')) {
      const who = g.traders.find((t) => t.id === this.tradeWith && !t.raid);
      const here = !!who && who.state === 1;
      const buys = here ? g.tradeLeft(who, true) : 0, sells = here ? g.tradeLeft(who, false) : 0;
      this.tradeHave.set(
        [R_STONE, R_COAL, R_IRON, R_GOLD, R_WOOD, R_MEAD].map((k) => resHtml(k, k === R_GOLD ? g.coins : g.total[k])).join('') +
          `<div class="who">${here ? `buys for <b>${buys}</b> more gold · sells for <b>${sells}</b> more gold · ${ICON.clock} ${Math.max(1, Math.ceil(Math.max(0, who.t) / 60))} min` : 'Gone'}</div>`,
      );
      TRADES.forEach((t, i) => {
        const buy = t.get === R_GOLD;
        const n = here ? who.asked[i] : 0;
        // (More can be ordered while the merchant has the gold for it - or the goods - left.)
        const more = here && (buy ? buys >= t.m : sells >= t.n);
        const row = this.tradeRows[i];
        row[0].disabled = n <= 0;
        row[1].disabled = !more;
        row[2].disabled = !more;
        this.tradeAsked[i].set(n > 0 ? `×${n} · ${who!.got[i] % t.n}/${t.n}` : '');
      });
    }
  }
}
