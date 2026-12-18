import { distance } from '../game/stations.js';

const tasks = { reserve: 'Stockroom · R1', stage: 'Scan into stage 03', bay: 'Deliver to bay 03' };
const clock = o => {
  if (o.phase === 'shelf') return 'Shopper in ' + Math.max(0, Math.ceil(o.raceSeconds - o.elapsed)) + 's';
  if (o.phase === 'bay') {
    const left = o.pickupSeconds - o.pickupElapsed;
    return left >= 0 ? 'Pickup · ' + Math.ceil(left) + 's' : 'Over by ' + Math.ceil(-left) + 's';
  }
  return 'Shift · ' + Math.floor(o.elapsed) + 's';
};
const set = (el, value) => { if (el.textContent !== value) el.textContent = value; };

export class OrderHud {
  constructor({ shift, cameras, bus }) {
    Object.assign(this, { shift, cameras });
    this.muted = false;
    this.lastAngle = null;
    for (const id of ['order', 'task', 'clock', 'guide', 'notice', 'arrow', 'direction', 'keys', 'sight']) {
      this[id] = document.getElementById(id);
    }
    this._unsubs = [
      bus.on('control:active', active => {
        if (!active && this.order) this.order.hidden = true;
      }),
      bus.on('audio:muted', muted => {
        this.muted = !!muted;
      }),
    ];
  }

  frame() {
    const { active, controls, player, order, path, target, meters, message, practice } = this.shift;
    const map = this.cameras.active === this.cameras.overview;
    this.order.hidden = !active || !controls.active || order.phase === 'complete';
    if (this.order.hidden) return;
    const { stations, hint: shelfHint } = this.shift.job;
    const goal = stations[order.phase];
    const next = distance(player, goal) < 2.5 && path.length <= 1 ? goal : path[0];
    const ready = target && (target === order.phase || target === 'decoy' && order.phase === 'shelf'
      || target === 'wrongBay' && order.phase === 'bay' || target === 'shelf' && order.phase === 'reserve');
    this.sight.hidden = map;
    this.arrow.hidden = !!ready || !next || map;
    this.guide.classList.toggle('ready', ready && target === order.phase);
    if (!this.arrow.hidden) {
      const bearing = Math.atan2(player.x - next.x, player.z - next.z);
      const angle = player.yaw - bearing;
      if (this.lastAngle === null || Math.abs(angle - this.lastAngle) >= 1e-3) {
        this.lastAngle = angle;
        this.arrow.style.transform = 'rotate(' + angle + 'rad)';
      }
    }
    set(this.task, order.phase === 'shelf' ? shelfHint : tasks[order.phase]);
    set(this.notice, message);
    set(this.clock, practice ? 'Practice' : clock(order));
    const hint = !next ? 'Step away from the wall' : meters < 1.5 ? 'Face the label' : Math.ceil(meters) + ' m · ' + goal.label;
    const action = target === 'bay' ? 'Hand off at' : 'Scan';
    set(this.direction, ready ? 'E  ·  ' + action + ' ' + stations[target].label : hint);
    set(this.keys, 'Tab ' + (map ? 'return' : 'map') + '  ·  V palette  ·  M ' + (this.muted ? 'unmute' : 'mute') + '  ·  Esc pause');
  }

  dispose() {
    for (const unsub of this._unsubs) unsub?.();
    this._unsubs.length = 0;
  }
}
