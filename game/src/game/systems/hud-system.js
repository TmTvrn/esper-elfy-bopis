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
    if (dt > 0) this.fps += (1 / dt - this.fps) * 0.1;
    if (now - this.shownAt < REFRESH_MS) return;
    this.shownAt = now;
    const { player: p, stopwatch } = this;
    this.hud.show([
      this.areas.name,
      `${Math.round(this.fps)} fps (${this.backendName})   x ${p.x.toFixed(1)}  z ${p.z.toFixed(1)}   stopwatch ${stopwatch.seconds.toFixed(1)} s${stopwatch.running ? ' (running)' : ''}`,
      this.pointerLook?.active
        ? `Mouse ${this.pointerLook.locked ? 'locked' : 'free'}   yaw ${Math.round(p.yaw * 180 / Math.PI)}°  pitch ${Math.round(p.pitch * 180 / Math.PI)}°`
        : '',
      CONTROLS_HELP,
    ].filter(Boolean));
  }
}
