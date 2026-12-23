// Keeps the corner text up to date: area, frame rate, position, stopwatch and which renderer is in use.

const REFRESH_MS = 250;
const CONTROLS_HELP = 'WASD move · Mouse / IJKL look · Shift run · Tab map · V palette · T stopwatch · Esc pause';

export class HudSystem {
  constructor({ hud, player, areas, stopwatch, backendName, pointerLook }) {
    Object.assign(this, { hud, player, areas, stopwatch, backendName, pointerLook });
    this.fps = 0;
    this.shownAt = 0;
  }

  frame(alpha, dt, now) {
    if (dt > 1e-4 && Number.isFinite(dt)) this.fps += (1 / dt - this.fps) * 0.1;
    if (now - this.shownAt < REFRESH_MS) return;
    this.shownAt = now;
    const { player: p, stopwatch, pointerLook } = this;
    const running = stopwatch.running ? ' (running)' : '';
    const stats = `${Math.round(this.fps)} fps (${this.backendName})   `
      + `x ${p.x.toFixed(1)}  z ${p.z.toFixed(1)}   stopwatch ${stopwatch.seconds.toFixed(1)} s${running}`;
    const pointerLabel = pointerLook?.mode === 'touch'
      ? 'Touch'
      : `Mouse ${pointerLook?.locked ? 'locked' : 'free'}`;
    const look = pointerLook?.active
      ? `${pointerLabel}   yaw ${Math.round(p.yaw * 180 / Math.PI)}°  pitch ${Math.round(p.pitch * 180 / Math.PI)}°`
      : '';
    this.hud.show([this.areas.name, stats, look, CONTROLS_HELP].filter(Boolean));
  }
}
