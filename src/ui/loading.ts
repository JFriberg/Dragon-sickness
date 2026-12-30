// The bar that is shown while the game is read and built.
//
// It stands in the page itself (`index.html`), so that it is there before any of this is: until the first
// word comes from here it only moves, and from then on it says how far along things are. It is taken away
// when the land has been drawn - and brought back while a kept game is read.

const box = document.getElementById('loading');
const fill = document.getElementById('loadbar');
const say = document.getElementById('loadsay');
const num = document.getElementById('loadnum');

let part = 0;
let up = box !== null;
let said = '';

export const loading = {
  /** What was being done, and when it began (in milliseconds of the page): for whoever wants to know where the time goes. */
  log: [] as [string, number][],

  /** Is it on the screen, over everything? */
  get up(): boolean {
    return up;
  },

  /** How far along it is, 0 to 1, and what is being done. It does not go back. */
  set(to: number, what = ''): void {
    if (!up || !box) return;
    part = Math.max(part, Math.min(1, to));
    if (what && what !== said) {
      said = what;
      this.log.push([what, Math.round(performance.now())]);
      if (say) say.textContent = what;
    }
    const pc = Math.round(part * 100);
    box.classList.add('known');
    box.setAttribute('aria-valuenow', String(pc));
    if (fill) fill.style.width = `${(part * 100).toFixed(1)}%`;
    if (num) num.textContent = `${pc}%`;
  },

  /**
   * Let what was set be seen, before the next long piece of work: a frame of the browser's - or, where it
   * draws none (a window that is not in front), a moment.
   */
  seen(): Promise<void> {
    return new Promise((ok) => {
      let did = false;
      const go = (): void => {
        if (did) return;
        did = true;
        ok();
      };
      requestAnimationFrame(() => setTimeout(go, 0));
      setTimeout(go, 150);
    });
  },

  /** Shown again, from nothing: a kept game is being read back. */
  open(what: string): void {
    if (!box) return;
    up = true;
    part = 0;
    said = '';
    box.classList.remove('gone');
    this.set(0, what);
  },

  /** All is read and built: it goes. */
  done(): void {
    if (!up || !box) return;
    this.set(1);
    this.log.push(['done', Math.round(performance.now())]);
    up = false;
    box.classList.add('gone');
  },
};
