// Keys and the mouse, gathered in one place so that the cameras and the tools read the same state.

export class Input {
  readonly keys = new Set<string>();
  /** The cursor, in CSS pixels from the top left of the view. */
  x = 0;
  y = 0;
  /** Movement since the last frame. */
  dx = 0;
  dy = 0;
  wheel = 0;
  /** The wheel again, counted in clicks of it: one for each click of a mouse wheel, a share of one for each nudge of a touchpad. */
  notch = 0;
  /** Buttons held: 0 left, 1 middle, 2 right. */
  readonly down = [false, false, false];
  /** How far a turn of the hand turns the camera, and how much a turn of the wheel counts for: 1 is as the game was made. */
  sens = 1;
  scroll = 1;
  /**
   * What each button of the mouse does, by the button as the browser numbers it (0 left, 1 middle, 2 right):
   * 0 the main one, that marks and clicks; 1 the one that drags the ground; 2 the one that turns the camera
   * and steps back. Everything else in the game reads buttons by what they do, not by which they are.
   */
  readonly map = [0, 1, 2];
  /** The main button and the one that turns the camera change places: so it is while the camera looks on from above. */
  swap = false;
  /** What each button was doing when it went down: it comes up as that, whatever has changed since. */
  private readonly was = [0, 1, 2];
  /** The game itself has just let the mouse go; else it was the browser that took it back - on Esc, which it does not tell of. */
  private letGo = false;
  /** The browser took the mouse back by itself, the window still in front: Esc was pressed. */
  onUnlock: (() => void) | null = null;
  /** The cursor is over the view and not over a panel. */
  over = false;
  /** The cursor is captured, and the mouse turns the camera. */
  locked = false;
  /** This browser would not let the cursor be captured: the mouse stays free. */
  /** How often in a row the browser has refused to hold the mouse. A refusal can be a passing thing (asked again too soon after Esc), so it is asked a few times before it is given up. */
  private refusals = 0;
  get lockFailed(): boolean {
    return this.refusals >= 3;
  }
  onPress: ((button: number) => void) | null = null;
  onRelease: ((button: number) => void) | null = null;
  onKey: ((code: string, e: KeyboardEvent) => void) | null = null;

  constructor(readonly el: HTMLElement) {
    const typing = (e: Event): boolean => {
      const t = e.target as HTMLElement | null;
      return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT');
    };
    window.addEventListener('keydown', (e) => {
      if (typing(e)) return;
      // Enter and the space bar would also press whatever button was last clicked: they are the game's.
      if (e.code === 'Tab' || e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Backspace' || e.code.startsWith('Arrow') || e.code === 'PageUp' || e.code === 'PageDown') e.preventDefault();
      if (!e.repeat) {
        this.keys.add(e.code);
        this.onKey?.(e.code, e);
      } else if (e.code === 'PageUp' || e.code === 'PageDown' || e.code === 'BracketLeft' || e.code === 'BracketRight' || e.code === 'ArrowUp' || e.code === 'ArrowDown') {
        this.onKey?.(e.code, e);
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.down.fill(false);
    });
    // Followed over the whole window, so that a pull that strays over a panel is not lost.
    window.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      if (this.locked) {
        // Some browsers now and then report one wild leap of the held mouse: it is not a turn of the hand.
        if (Math.abs(e.movementX) < 400 && Math.abs(e.movementY) < 400) {
          this.dx += e.movementX;
          this.dy += e.movementY;
        }
        this.x = r.width / 2;
        this.y = r.height / 2;
      } else {
        const nx = e.clientX - r.left, ny = e.clientY - r.top;
        this.dx += nx - this.x;
        this.dy += ny - this.y;
        this.x = nx;
        this.y = ny;
      }
      this.over = e.target === el || this.locked;
    });
    el.addEventListener('pointerleave', () => (this.over = false));
    el.addEventListener('pointerdown', (e) => {
      if (e.button > 2) return;
      const r = el.getBoundingClientRect();
      if (!this.locked) {
        this.x = e.clientX - r.left;
        this.y = e.clientY - r.top;
      }
      this.over = true;
      let b = this.map[e.button];
      if (this.swap && b !== 1) b = 2 - b;
      this.was[e.button] = b;
      this.down[b] = true;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // A pointer that is already gone cannot be captured, and need not be.
      }
      this.onPress?.(b);
      e.preventDefault();
    });
    el.addEventListener('pointerup', (e) => {
      if (e.button > 2) return;
      const b = this.was[e.button];
      this.down[b] = false;
      this.onRelease?.(b);
    });
    el.addEventListener('pointercancel', () => this.down.fill(false));
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener(
      'wheel',
      (e) => {
        this.wheel += Math.sign(e.deltaY) * Math.min(3, Math.max(1, Math.abs(e.deltaY) / 100)) * this.scroll;
        // In pixels a click of a wheel is a hundred or so; in lines, three; a touchpad sends many small ones.
        const px = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 100 : e.deltaY;
        this.notch += (Math.abs(px) >= 50 ? Math.sign(px) : px / 100) * this.scroll;
        e.preventDefault();
      },
      { passive: false },
    );
    document.addEventListener('pointerlockchange', () => {
      const was = this.locked;
      this.locked = document.pointerLockElement === el;
      if (this.locked) this.refusals = 0;
      else if (was && !this.letGo && document.hasFocus()) this.onUnlock?.();
      this.letGo = false;
    });
    document.addEventListener('pointerlockerror', () => {
      this.refusals++;
    });
  }

  /** Say which button of the mouse does each thing: for each of the three things, in the order above, its button. */
  bind(buttons: readonly number[]): void {
    for (let what = 0; what < 3; what++) this.map[buttons[what]] = what;
    this.down.fill(false);
  }

  key(...codes: string[]): boolean {
    for (const c of codes) if (this.keys.has(c)) return true;
    return false;
  }

  lock(on: boolean): void {
    if (on && !this.locked) {
      try {
        void (this.el.requestPointerLock() as unknown as Promise<void> | undefined)?.catch?.(() => undefined);
      } catch {
        this.refusals = 3;
      }
    } else if (!on && this.locked) {
      this.letGo = true;
      document.exitPointerLock();
    }
  }

  /** Forget the movement that has been read. */
  endFrame(): void {
    this.dx = 0;
    this.dy = 0;
    this.wheel = 0;
    this.notch = 0;
  }
}
