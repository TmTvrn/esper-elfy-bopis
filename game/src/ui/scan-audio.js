// Scanner earcons synthesized with Web Audio, no assets. Timbre: a soft rubber toy bell
// (sine plus two quiet inharmonic partials, rounded attack, small "squish" pitch drop, low-pass).
// Each note: [semitones from A4, start s, ring s, level, low-pass Hz].

const CUES = {
  // Quick rising major third, bright and short: "got it".
  correct: [[12, 0, 0.35, 1, 5200], [16, 0.075, 0.5, 1, 5200]],
  // Two slower falling notes a tritone apart, low and muffled: "not that one".
  wrong: [[-5, 0, 0.3, 0.8, 1500], [-11, 0.15, 0.4, 0.8, 1300]],
  // Same middle note twice, even and gentle: "nothing here", just information.
  empty: [[5, 0, 0.25, 0.6, 2600], [5, 0.13, 0.3, 0.5, 2600]],
  // Open fifths rising with a long ring and a soft high echo: a customer checked in.
  arrival: [[10, 0, 0.9, 0.9, 4200], [17, 0.18, 1.1, 0.9, 4200], [22, 0.38, 1.3, 0.45, 3800]],
  // Fast four-note major arpeggio, last note held: order finished.
  complete: [[15, 0, 0.3, 0.8, 6000], [19, 0.065, 0.3, 0.8, 6000], [22, 0.13, 0.3, 0.8, 6000], [27, 0.195, 1, 1, 6000]],
};
const PARTIALS = [[1, 1], [2.76, 0.18], [5.4, 0.05]]; // ratio, level (bell-like, soft)
const VOLUME = 0.16, MIN_GAP = 0.08, FADE = 0.03;

export function createScanAudio() {
  let ctx = null, master = null, muted = false, last = { id: null, at: -1, end: -1 };
  const active = new Set();

  function unlock() {
    try {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!ctx && AC) {
        ctx = new AC(); master = ctx.createGain();
        master.gain.value = muted ? 0 : VOLUME; master.connect(ctx.destination);
      }
      if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    } catch { ctx = null; }
  }
  function stopAll(fade = FADE) {
    if (!ctx) return;
    for (const v of active) v.cut(ctx.currentTime, fade);
    active.clear();
  }
  function voice(semis, at, ring, level, cutoff, out, nodes) {
    const f = 440 * 2 ** (semis / 12), oscs = [];
    const lp = ctx.createBiquadFilter();
    lp.frequency.value = cutoff; lp.Q.value = 0.5; lp.connect(out); // lowpass is the default type
    nodes.push(lp);
    for (const [ratio, amp] of PARTIALS) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(f * ratio * 1.03, at); // squish: start slightly sharp
      o.frequency.exponentialRampToValueAtTime(f * ratio, at + 0.04);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(level * amp, at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, at + ring * (ratio > 1 ? 0.45 : 1));
      o.connect(g).connect(lp);
      o.start(at); o.stop(at + ring + 0.02);
      oscs.push(o);
      nodes.push(g);
    }
    return oscs;
  }
  function play(id) {
    try {
      const cue = Array.isArray(id) ? id : CUES[id];
      if (!cue || muted || !ctx) return false;
      if (ctx.state !== 'running') {
        ctx.resume().catch(() => {});
        return false;
      }
      const now = ctx.currentTime;
      if (now - last.at < MIN_GAP || (id === last.id && now < last.end)) return false; // spam guard
      stopAll(); // one cue at a time: newest wins, older fades out
      const bus = ctx.createGain(), at = now + 0.005, nodes = [];
      bus.connect(master);
      const oscs = cue.flatMap(([s, t, r, l, c]) => voice(s, at + t, r, l, c, bus, nodes));
      const end = at + Math.max(...cue.map(([, t, r]) => t + r)) + 0.03;
      const v = { cut(t, fade) { bus.gain.setTargetAtTime(0, t, fade / 3); for (const o of oscs) try { o.stop(t + fade); } catch {} } };
      let left = oscs.length; // disconnect everything once the last oscillator ends
      for (const o of oscs) o.onended = () => {
        o.disconnect();
        if (--left === 0) {
          active.delete(v);
          for (const n of nodes) n.disconnect();
          bus.disconnect();
        }
      };
      active.add(v);
      last = { id, at: now, end };
      return true;
    } catch { return false; }
  }
  function setMuted(value) {
    muted = !!value;
    if (!ctx) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(muted ? 0 : VOLUME, ctx.currentTime);
    if (muted) stopAll(0.005);
  }
  function dispose() {
    stopAll(0);
    const closing = ctx;
    ctx = null;
    master = null;
    closing?.close?.().catch(() => {});
  }

  return { unlock, play, setMuted, dispose };
}
