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
  /** Buttons held: 0 left, 1 middle, 2 right. */
  readonly down = [false, false, false];
  /** The cursor is over the view and not over a panel. */
  over = false;
  /** The cursor is captured, and the mouse turns the camera. */
  locked = false;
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
      if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'PageUp' || e.code === 'PageDown') e.preventDefault();
      if (!e.repeat) {
        this.keys.add(e.code);
        this.onKey?.(e.code, e);
      } else if (e.code === 'PageUp' || e.code === 'PageDown' || e.code === 'BracketLeft' || e.code === 'BracketRight') {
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
        this.dx += e.movementX;
        this.dy += e.movementY;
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
      this.down[e.button] = true;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // A pointer that is already gone cannot be captured, and need not be.
      }
      this.onPress?.(e.button);
      e.preventDefault();
    });
    el.addEventListener('pointerup', (e) => {
      if (e.button > 2) return;
      this.down[e.button] = false;
      this.onRelease?.(e.button);
    });
    el.addEventListener('pointercancel', () => this.down.fill(false));
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener(
      'wheel',
      (e) => {
        this.wheel += Math.sign(e.deltaY) * Math.min(3, Math.max(1, Math.abs(e.deltaY) / 100));
        e.preventDefault();
      },
      { passive: false },
    );
    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === el;
    });
  }

  key(...codes: string[]): boolean {
    for (const c of codes) if (this.keys.has(c)) return true;
    return false;
  }

  lock(on: boolean): void {
    if (on && !this.locked) void (this.el.requestPointerLock() as unknown as Promise<void> | undefined)?.catch?.(() => undefined);
    else if (!on && this.locked) document.exitPointerLock();
  }

  /** Forget the movement that has been read. */
  endFrame(): void {
    this.dx = 0;
    this.dy = 0;
    this.wheel = 0;
  }
}
