import { Order } from '../order.js';
import { createRoutePlanner } from '../route.js';
import { approach, distance, scanTarget, flashfold } from '../stations.js';

const REFRESH_INTERVAL = 0.12;
const NOTICE_DURATION = 2.4;
const SCAN_CHECK_RADIUS = 4;

// The clock is driven only by fixed steps. Menus, paused tabs and free exploration
// never advance stock, NPC motion, messages or curbside time.
export class ShiftSystem {
  constructor({ world, player, controls, bus, job = flashfold, canScan = () => true }) {
    Object.assign(this, { player, controls, bus, job, solids: world.solids });
    this.route = (job.routePlanner ?? createRoutePlanner)(world);
    this.order = new Order(job);
    this.active = false;
    this.practice = false;
    this.pending = false;
    this.message = '';
    this.until = 0;
    this.nextRefresh = 0;
    this.path = [];
    this.target = null;
    this.meters = 0;
    bus.on('action', action => {
      // The directory keeps the clock running but covers the scanner.
      if (action === 'toggleView') this.pending = false;
      if (action === 'scan' && this.active && controls.active && canScan()) this.pending = true;
    });
    bus.on('control:active', active => { if (!active) this.pending = false; });
  }

  start(practice) {
    this.practice = practice;
    this.order = new Order(practice ? { raceSeconds: Infinity, pickupSeconds: Infinity } : this.job);
    this.active = true;
    this.pending = false;
    this.message = '';
    this.until = 0;
    this.nextRefresh = 0;
    this.path = [];
    this.refresh();
  }

  refresh() {
    const phase = this.order.phase;
    if (phase === 'complete' || !this.job.stations[phase]) return;
    this.target = scanTarget(this.player, this.solids, this.job.stations);
    const goal = approach(phase, this.job.stations);
    this.path = this.route(this.player, goal);
    this.meters = 0;
    let prev = this.player;
    for (const point of this.path) {
      this.meters += distance(prev, point);
      prev = point;
    }
    this.nextRefresh = this.order.elapsed + REFRESH_INTERVAL;
    this.bus.emit('path', this.path);
  }

  notice(text, sound) {
    this.message = text;
    this.until = this.order.elapsed + NOTICE_DURATION;
    if (sound) this.bus.emit('sound', sound);
  }

  fixedUpdate(dt) {
    const o = this.order;
    if (!this.active || !this.controls.active || o.phase === 'complete') return;
    const before = o.phase;
    o.tick(dt);
    if (o.elapsed >= this.until) this.message = '';
    if (before === 'shelf' && o.shopperWon) this.notice('Shopper took the last box. Try reserve R1.', 'empty');
    if (this.pending) {
      this.pending = false;
      const id = scanTarget(this.player, this.solids, this.job.stations);
      const result = o.scan(id);
      if (result === 'complete') {
        this.bus.emit('sound', result);
        this.bus.emit('delivered', o);
        return;
      }
      if (result === 'wrong') {
        const text = id === 'decoy'
          ? this.job.stations.decoy.label + ' edition. Look for ' + this.job.stations.shelf.label + '.'
          : 'Wrong bay. Tumbo is in 03.';
        this.notice(text, 'wrong');
      }
      if (result === 'empty') this.notice('Shelf empty. Check reserve R1.', 'empty');
      if (result === 'ignored') this.notice(id ? 'Check the next stop on your ticket.' : 'Move closer and face the label.');
      if (result === 'correct') {
        if (o.phase === 'bay') this.notice('Tumbo just arrived in bay 03!', 'arrival');
        else this.notice(this.job.stations.shelf.label + ' scanned. Take it to staging.', 'correct');
      }
    }
    if (o.phase !== before || o.elapsed >= this.nextRefresh) this.refresh();
    else if (distance(this.player, this.job.stations[o.phase]) < SCAN_CHECK_RADIUS || this.target) {
      this.target = scanTarget(this.player, this.solids, this.job.stations);
    }
  }
}
