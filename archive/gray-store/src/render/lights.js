// The gray box's lighting: mostly flat ambient light, so a gray on a wall or shelf front shows
// close to its number, plus a weak sun and a weaker fill so boxes read as solid.

import { AmbientLight, DirectionalLight, Euler, Group, Vector3 } from 'three';

const DEGREES = Math.PI / 180;

export function createLights(env) {
  const lights = new Group();
  lights.name = 'Lights';
  // three.js light units are pi times smaller than plain "1 = fully lit", so scale up.
  lights.add(new AmbientLight(0xffffff, env.ambient * Math.PI));
  lights.add(directional('Sun', env.sun, env.sun_angle_degrees));
  lights.add(directional('Fill', env.fill, env.fill_angle_degrees));
  return lights;
}

function directional(name, strength, [pitch, yaw]) {
  const light = new DirectionalLight(0xffffff, strength * Math.PI);
  light.name = name;
  const direction = new Vector3(0, 0, -1).applyEuler(new Euler(pitch * DEGREES, yaw * DEGREES, 0, 'YXZ'));
  light.position.copy(direction.multiplyScalar(-100));
  return light;
}
