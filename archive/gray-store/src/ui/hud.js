// The text in the corner of the screen.

export class Hud {
  constructor(element) {
    this.element = element;
  }

  show(lines) {
    this.element.textContent = lines.join('\n');
  }
}
