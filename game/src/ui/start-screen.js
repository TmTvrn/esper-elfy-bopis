// The "Click to walk the store" cover. A click hands the mouse to the game; it comes back
// whenever the player lets go of control.

export class StartScreen {
  constructor(element, pointerLook, bus) {
    this.element = element;
    element.addEventListener('click', () => pointerLook.capture());
    bus.on('control:active', (active) => this.setHidden(active));
  }

  setHidden(hidden) {
    this.element.classList.toggle('hidden', hidden);
  }
}
