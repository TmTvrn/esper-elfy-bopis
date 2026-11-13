// Turns a WorldModel into things three.js can draw. This is the only place the world's data
// meets the renderer.

import { Group, MeshLambertMaterial, Scene } from 'three';
import { grayColor } from './gray.js';
import { createInstancedBoxes } from './instanced-boxes.js';
import { createLights } from './lights.js';
import { createShapes } from './shapes.js';
import { createSpecialBoxes } from './special-boxes.js';

export function createWorldScene(model) {
  const scene = new Scene();
  scene.background = grayColor(model.sky);

  // One material for every box: its gray comes from the instance. Lambert is the cheapest lit material.
  const material = new MeshLambertMaterial();
  const world = new Group();
  world.name = 'World';
  world.add(
    createLights(model.lights),
    createInstancedBoxes(model.fixtures, material, { name: 'Fixtures' }),
    createInstancedBoxes(model.products, material, { name: 'Products' }),
    createSpecialBoxes(model.specials),
    createShapes(model.shapes, material),
  );
  scene.add(world);
  return scene;
}
