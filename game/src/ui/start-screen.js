const byId = id => document.getElementById(id);
const seconds = n => n.toFixed(1) + 's';

export class StartScreen {
  constructor(element, pointer, bus, audio) {
    this.element = element;
    this.heading = byId('headline');
    this.brief = byId('brief');
    this.begin = byId('begin');
    this.browse = byId('browse');
    this.option = byId('option');
    this.intro = [this.heading.textContent, this.brief.textContent];
    this.home();
    const play = mode => {
      this.running = true;
      if (mode !== 'resume') bus.emit('start', { mode, practice: byId('relaxed').checked });
      pointer.capture();
      audio.unlock();
    };
    this.begin.onclick = () => play(this.running ? 'resume' : 'order');
    this.browse.onclick = () => {
      if (this.running) this.home();
      else play('browse');
    };
    bus.on('control:active', active => {
      if (!active) document.getElementById('order').hidden = true;
      if (!active && this.running) {
        this.heading.textContent = 'Paused';
        this.brief.textContent = 'Resume to continue from here. Ending this run clears your progress.';
        this.begin.textContent = 'Resume';
        this.browse.textContent = 'End run';
        this.option.hidden = true;
      }
      this.setHidden(active);
      if (!active) this.begin.focus();
    });
    bus.on('delivered', order => {
      this.home();
      pointer.release();
      this.heading.textContent = 'Delivered to Tumbo!';
      const route = order.shopperWon ? 'Stockroom save' : 'Shelf pick';
      const time = order.pickupElapsed;
      const score = order.pickupSeconds === Infinity ? 'Practice' :
        seconds(order.elapsed) + ' total · ' + seconds(time) + ' curbside · ' + (time > order.pickupSeconds ? 'Late' : 'On time');
      this.brief.textContent = route + ' · ' + order.mistakes + ' wrong scans. ' + score;
      this.begin.textContent = 'Play again';
    });
  }

  home() {
    this.running = false;
    [this.heading.textContent, this.brief.textContent] = this.intro;
    this.begin.disabled = false;
    this.begin.textContent = 'Start order';
    this.browse.textContent = 'Explore store';
    this.option.hidden = false;
    this.setHidden(false);
  }

  setHidden(hidden) { this.element.hidden = hidden; }
}
