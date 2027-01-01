// The page of numbers, at `info/` beside the game: the life, the blows and the armour of everybody and of all that
// is built. It is written out of the same numbers the game goes by, each time the game is built (see
// `vite.config.ts`), so that it cannot say anything else than they do. It is one file, with nothing to fetch.
import { DEN, DOORS, GATE, GATES, GOBLIN, GUARD, RAID, STRUCTS, WAR, isDoor, type StructKind } from './sim/config';

interface Row {
  name: string;
  /** What is said under the name. */
  note: string;
  hp: string;
  dmg: string;
  /** How often, and how far. */
  pace: string;
  armour: string;
  armourNote?: string;
}

const s = (n: number): string => `${Number(n.toFixed(1))} s`;
const esc = (t: string): string => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const NONE = '–';

/** Everybody there is. */
export function unitRows(): { title: string; rows: Row[] }[] {
  const spear = { dmg: String(WAR.hit), pace: `spear, every ${s(WAR.every)}, reaches ${WAR.reach} cells` };
  const plate = { armour: `${WAR.side}%`, armourNote: `${WAR.front}% from the front behind raised shields` };
  return [
    {
      title: 'Your hold',
      rows: [
        { name: 'King, under arms', note: 'In his armour from the king’s rack.', hp: String(WAR.hp), ...spear, ...plate },
        { name: 'Dwarf at arms', note: 'Called up by the king, with a set from a weapon rack.', hp: String(WAR.hp), ...spear, ...plate },
        { name: 'Guard', note: 'Posted at a guard stand.', hp: String(WAR.hp), dmg: String(GUARD.halberd), pace: `halberd, every ${s(WAR.every)}, reaches ${GUARD.reach} cells`, armour: `${WAR.side}%` },
        {
          name: 'Crossbow dwarf', note: 'Posted at a crossbow stand, in ring mail.', hp: String(WAR.hp), dmg: String(GUARD.bolt),
          pace: `bolt, every ${s(WAR.every * GUARD.reload)}, flies ${GUARD.range} cells and 1 more for each cell of height, up to ${GUARD.range + GUARD.rise}`, armour: `${WAR.side}%`,
        },
        { name: 'King, without armour', note: 'Thieves do not go for him; the folk of a troll cave do.', hp: String(WAR.hp), dmg: NONE, pace: '', armour: '0%' },
        { name: 'Dwarf at work', note: `Walks away from enemies nearer than ${WAR.shy} cells.`, hp: String(WAR.hp), dmg: NONE, pace: '', armour: '0%' },
      ],
    },
    {
      title: 'Enemies',
      rows: [
        { name: 'Bandit', note: 'Comes by night to rob the market, three together.', hp: String(WAR.raider.hp), dmg: String(WAR.raider.hit), pace: `cudgel, every ${s(WAR.raider.every)}`, armour: '0%' },
        { name: 'Goblin', note: `Comes for the gold, ${GOBLIN.n} together.`, hp: String(WAR.goblin.hp), dmg: String(WAR.goblin.hit), pace: `blade or club, every ${s(WAR.goblin.every)}`, armour: '0%' },
        { name: 'Cave troll', note: `One in each of the ${DEN.n} troll caves, with ${DEN.goblins} goblins. Breaks rock that is in its way.`, hp: String(WAR.troll.hp), dmg: String(WAR.troll.hit), pace: `club, every ${s(WAR.troll.every)}, reaches ${WAR.troll.reach} cells, and armour counts half against it`, armour: `${WAR.troll.armour}%` },
      ],
    },
  ];
}

/** Gates, and what else can be beaten down: with how many blows of each who tries it take to do it. */
export function gateRows(): { name: string; note: string; hp: number; bandit: number; goblin: number }[] {
  const blows = (hp: number, can: boolean, hit: number): number => (can ? Math.ceil(hp / hit) : 0);
  const out = GATES.slice(1).map((g) => ({
    name: g.name, note: `Entrance gate, level ${g.level}`, hp: g.hp,
    bandit: blows(g.hp, g.level <= RAID.breaks, WAR.raider.hit), goblin: blows(g.hp, g.level <= GOBLIN.breaks, WAR.goblin.hit),
  }));
  for (const k of ['ingate', 'irongate'] as const) {
    const iron = k === 'irongate';
    out.push({ name: STRUCTS[k].name, note: 'Gate inside the mountain', hp: DOORS.hp[k], bandit: blows(DOORS.hp[k], !iron, WAR.raider.hit), goblin: blows(DOORS.hp[k], !iron, WAR.goblin.hit) });
  }
  return out;
}

/** What is built, and nobody beats on. */
export const sturdy = (): string[] => (Object.keys(STRUCTS) as StructKind[]).filter((k) => !isDoor(k)).map((k) => STRUCTS[k].name);

const CSS = `
:root { color-scheme: dark; --ink: #ece3d0; --dim: #a79f8c; --gold: #e2b04a; --line: rgba(200, 160, 90, .2); --serif: 'Iowan Old Style', 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif; }
* { box-sizing: border-box; }
body { margin: 0; background: #0b0a09 radial-gradient(1200px 500px at 50% -120px, #2a2013, transparent) no-repeat; color: var(--ink); font: 16px/1.5 system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }
main { max-width: 1000px; margin: 0 auto; padding: 48px 20px 72px; }
h1 { margin: 0; font: 400 clamp(28px, 6vw, 44px)/1.1 var(--serif); color: var(--gold); text-wrap: balance; }
h2 { margin: 44px 0 10px; font: 400 25px/1.2 var(--serif); color: #f3dfae; }
p { margin: 10px 0; color: var(--dim); max-width: 66ch; }
a { color: var(--gold); }
.wide { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }
caption { text-align: left; }
th, td { padding: 11px 12px; text-align: left; vertical-align: top; border-bottom: 1px solid var(--line); }
thead th { padding-bottom: 7px; font-size: 13px; font-weight: 600; color: var(--dim); white-space: nowrap; }
tbody th { font-weight: 600; min-width: 190px; }
td.n { font-size: 20px; line-height: 1.2; font-weight: 600; white-space: nowrap; }
.n.r, th.r { text-align: right; }
small { display: block; margin-top: 2px; font-size: 13.5px; line-height: 1.4; font-weight: 400; color: var(--dim); white-space: normal; }
td.n small { min-width: 120px; max-width: 250px; }
.safe { color: #a9c8a0; font-size: 15px; }
footer { margin-top: 48px; }
`;

const unitTable = (rows: Row[]): string => `<div class="wide"><table>
<thead><tr><th scope="col">Unit</th><th scope="col">HP</th><th scope="col">Damage</th><th scope="col">Armour</th></tr></thead>
<tbody>
${rows.map((r) => `<tr><th scope="row">${esc(r.name)}<small>${esc(r.note)}</small></th><td class="n">${r.hp}</td><td class="n">${r.dmg}${r.pace ? `<small>${esc(r.pace)}</small>` : ''}</td><td class="n">${r.armour}${r.armourNote ? `<small>${esc(r.armourNote)}</small>` : ''}</td></tr>`).join('\n')}
</tbody></table></div>`;

/** The whole page. */
export function infoPage(home = '../'): string {
  const blows = (n: number): string => (n > 0 ? `<td class="n">0%<small>${n} blows break it</small></td>` : '<td class="n"><span class="safe">100%</span><small>never breaks it</small></td>');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Dragon-sickness: HP, damage and armour of every unit and building.">
<meta name="theme-color" content="#0b0a09">
<title>Dragon-sickness: units and buildings</title>
<style>${CSS}</style>
</head>
<body>
<main>
<h1>Units and buildings</h1>
<p>HP, damage and armour in Dragon-sickness. Armour is the share of each blow that is kept out: at 50%, a blow of 10 takes 5.</p>
${unitRows().map((g) => `<h2>${g.title}</h2>\n${unitTable(g.rows)}`).join('\n')}
<h2>Gates</h2>
<p>A gate left alone for ${GATE.settle} seconds starts to mend by itself. One that is broken hangs open until the enemies are gone and the dwarfs have mended it with wood.</p>
<div class="wide"><table>
<thead><tr><th scope="col">Gate</th><th scope="col">HP</th><th scope="col">Damage</th><th scope="col">Armour against bandits</th><th scope="col">Armour against goblins</th></tr></thead>
<tbody>
${gateRows().map((g) => `<tr><th scope="row">${esc(g.name)}<small>${esc(g.note)}</small></th><td class="n">${g.hp}</td><td class="n">${NONE}</td>${blows(g.bandit)}${blows(g.goblin)}</tr>`).join('\n')}
</tbody></table></div>
<h2>Other buildings</h2>
<p>These have no HP, damage or armour, because enemies do not attack them: ${sturdy().map((n) => esc(n)).join(', ')}. In the market, bandits break up the merchants’ stalls.</p>
<footer><p><a href="${home}">Play Dragon-sickness</a></p></footer>
</main>
</body>
</html>
`;
}
