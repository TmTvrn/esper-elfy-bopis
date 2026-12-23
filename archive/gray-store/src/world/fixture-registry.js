// The list of fixture types the layout files can ask for. New types are added here by name,
// so nothing that builds the world has to change when a fixture is added.

export class FixtureRegistry {
  constructor() {
    this.builders = new Map();
  }

  /** `build(ctx, options)` adds the fixture and may return the floor rectangle it takes up. */
  register(type, build) {
    if (this.builders.has(type)) throw new Error(`Fixture type "${type}" is registered twice`);
    this.builders.set(type, build);
    return this;
  }

  get(type) {
    const build = this.builders.get(type);
    if (!build) throw new Error(`Unknown fixture type "${type}"`);
    return build;
  }
}
