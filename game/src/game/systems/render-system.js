// Draws the frame: moves the player's view to match the player, then renders through the active camera.

export class RenderSystem {
  constructor({ renderer, scene, cameras, player, playerView, bus }) {
    Object.assign(this, { renderer, scene, cameras, player, playerView });
    bus.on('action', (name) => { if (name === 'toggleView') cameras.toggleOverview(); });
  }

  frame(alpha) {
    this.playerView.sync(this.player, alpha);
    this.renderer.render(this.scene, this.cameras.active);
  }
}
