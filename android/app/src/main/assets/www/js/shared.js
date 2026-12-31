// Small pieces that more than one module needs.
import { Vector3 } from "three";

export const GRAVITY = 9.81;
const point = new Vector3();

// A repeatable random source: the same seed gives the same numbers, each from 0 up to 1.
export function seeded(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// Lines for a vertex shader that draw a surface closer in depth only, by metres, so nothing under it can cover it.
export function nearer(position, metres) {
  return `vec4 nearer = projectionMatrix * (${position} + vec4(0.0, 0.0, ${metres}, 0.0));
gl_Position.z = nearer.z / nearer.w * gl_Position.w;`;
}

// Index of the vertex nearest to a place, the first one on a tie.
export function nearestVertex(position, place) {
  let best = 0, closest = Infinity;
  for (let i = 0; i < position.count; i++) {
    const d = point.fromBufferAttribute(position, i).distanceToSquared(place);
    if (d < closest) [best, closest] = [i, d];
  }
  return best;
}
