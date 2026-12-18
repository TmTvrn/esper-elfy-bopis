const byId = id => document.getElementById(id);
const seconds = n => n.toFixed(1) + 's';

function setupViewControls(pointer, bus) {
  const hint = byId('mouse-help'), full = byId('fullscreen');
  const cleanups = [];
  let timer;
  function notify(message) {
    clearTimeout(timer);
    if (!hint) return;
    hint.hidden = false;
    hint.textContent = message;
    if (message) timer = setTimeout(() => { hint.textContent = ''; }, 5000);
  }
  cleanups.push(() => clearTimeout(timer));
  cleanups.push(bus.on('control:active', active => { if (!active) notify(''); }));
  cleanups.push(bus.on('mouse:mode', mode => {
    if (mode === 'locked') return notify('');
    const embedded = window.top !== window || !pointer.canvas.requestPointerLock;
    notify(embedded ? 'Windowed mouse look · IJKL to turn · Open in Chrome for full mouse control'
      : 'Mouse limited to window · P to retry capture · IJKL to turn');
  }));

  if (!full || !document.fullscreenEnabled || !document.documentElement.requestFullscreen) {
    return () => { for (const fn of cleanups) fn(); };
  }
  full.hidden = false;
  function toggle() {
    if (pointer.active && !pointer.locked) pointer.retryLock(true);
    const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    change?.catch(() => notify('Full screen is unavailable in this window.'));
  }
  const onFullscreenChange = () => {
    full.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
  };
  full.onclick = toggle;
  cleanups.push(() => { full.onclick = null; });
  cleanups.push(bus.on('action', action => { if (action === 'fullscreen') toggle(); }));
  document.addEventListener('fullscreenchange', onFullscreenChange);
  cleanups.push(() => document.removeEventListener('fullscreenchange', onFullscreenChange));
  return () => { for (const fn of cleanups) fn(); };
}

export class StartScreen {
  constructor(element, pointer, bus, audio) {
    this._cleanups = [setupViewControls(pointer, bus)];
    this.element = element;
    this.heading = byId('headline');
    this.brief = byId('brief');
    this.begin = byId('begin');
    this.browse = byId('browse');
    this.option = byId('option');
    this.modes = [...element.querySelectorAll('button[data-mode]')];
    this.intro = [this.heading.textContent, this.brief.textContent];
    this.home();
    const play = mode => {
      this.running = true;
      if (mode !== 'resume') bus.emit('start', { mode, practice: !!byId('relaxed')?.checked });
      pointer.capture();
      audio.unlock();
    };
    this.begin.onclick = () => play(this.running ? 'resume' : 'order');
    for (const button of this.modes) button.onclick = () => play(button.dataset.mode);
    this.browse.onclick = () => {
      if (this.running) this.home();
      else play('browse');
    };
    this._cleanups.push(bus.on('control:active', active => {
      if (!active && this.running) {
        this.heading.textContent = 'Paused';
        this.brief.textContent = 'Resume to continue from here. Ending this run clears your progress.';
        this.begin.textContent = 'Resume';
        this.browse.textContent = 'End run';
        this.option.hidden = true;
        for (const button of this.modes) button.hidden = true;
      }
      this.setHidden(active);
      if (!active) this.begin.focus();
    }));
    this._cleanups.push(bus.on('session:complete', ({ title, summary }) => {
      this.home();
      pointer.release();
      this.heading.textContent = title;
      this.brief.textContent = summary;
      this.begin.focus();
    }));
    this._cleanups.push(bus.on('delivered', order => {
      this.home();
      pointer.release();
      this.heading.textContent = 'Delivered to Tumbo!';
      const route = order.shopperWon ? 'Stockroom save' : 'Shelf pick';
      const time = order.pickupElapsed;
      const score = order.pickupSeconds === Infinity ? 'Practice' :
        seconds(order.elapsed) + ' total · ' + seconds(time) + ' curbside · ' + (time > order.pickupSeconds ? 'Late' : 'On time');
      this.brief.textContent = route + ' · ' + order.mistakes + ' wrong scans. ' + score;
      this.begin.textContent = 'Play again';
      this.begin.focus();
    }));
  }

  home() {
    this.running = false;
    [this.heading.textContent, this.brief.textContent] = this.intro;
    this.begin.disabled = false;
    this.begin.textContent = 'Start order';
    this.browse.textContent = 'Explore store';
    this.option.hidden = false;
    for (const button of this.modes) button.hidden = false;
    this.setHidden(false);
  }

  setHidden(hidden) { this.element.hidden = hidden; }

  dispose() {
    for (const fn of this._cleanups) fn?.();
    this._cleanups.length = 0;
    this.begin.onclick = null;
    this.browse.onclick = null;
    for (const button of this.modes) button.onclick = null;
  }
}
