// The festive outfit's fur: a skinned strip along the hems, with its fibres drawn on a texture in the browser.
import * as THREE from "three";
import { nearer, seeded } from "./shared.js";

const WIDTH = 0.020, RISE = 0.0048, INSET = 0.002, REPEAT = 0.102, SEGMENTS = 8;
const TOP = 0.018, END = 0.38, LIFT = 0.0075;
// At the top corner of a cup the strip sits further in, lies flatter and arches (metres up, metres down at its rims).
const TOP_INSET = 0.6, TOP_FLAT = 0.9, TOP_ARCH = [0.0025, 0.008];
// Toward its ends the strip narrows by END_TAPER and stands off by END_RISE metres.
const END_TAPER = 0.55, END_RISE = 0.004;
// The strip follows the slope of the cloth under it, within these bounds; its normals roll across it and lean out.
const SLOPE_FLOOR = 0.1, SLOPE_LIMIT = 2, ROLL = 1.7, LEAN = 0.34;
// Where the texture starts on each strip, so that no two show the same tufts: by side of the cup, and by cup.
const START = [0.19, 0.41];
const SIZE = 1024, HEIGHT = 192, TUFTS = 790, HAIRS = 21, SEED = 813;
const WAIST_SLOPE = 0.65, WAIST_TAPER = 0.015;
const LOOK = { color: 0xfffcfc, emissive: 0x483d41, roughness: 0.96, alphaTest: 0.04 };
// The texture, in its own pixels. A tuft is a patch of hairs that share a curl; each hair is one curved stroke.
const FLEECE = {
  base: "#c1aba1", band: 64, rows: 70, bend: 34, flow: [23, 28], length: [12, 19], shade: [158, 61],
  scatter: [20, 18], lean: 22, reach: [0.6, 0.78], tip: 50, noise: 74, tint: [4, 7], width: [0.5, 1.2],
  seam: 70, curve: [0.35, 0.72],
};
let material;

// Neighbouring fibres share a curl. Wrap entire tufts so the nap crosses the texture seam.
function fleece() {
  const random = seeded(SEED), F = FLEECE;
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  ctx.translate(0, HEIGHT / 2);
  ctx.fillStyle = F.base;
  ctx.fillRect(0, -F.band / 2, SIZE, F.band);
  ctx.lineCap = "round";
  for (let i = 0; i < TUFTS; i++) {
    const x = random() * SIZE, dir = random() < 0.5 ? -1 : 1;
    const y = (random() - 0.5) * F.rows, bend = (random() - 0.5) * F.bend;
    const flow = F.flow[0] + (random() - 0.5) * F.flow[1];
    const length = (F.length[0] + random() * F.length[1]) * dir;
    const shade = F.shade[0] + random() * F.shade[1];
    for (let j = 0; j < HAIRS; j++) {
      const a = x + (random() - 0.5) * F.scatter[0], b = y + (random() - 0.5) * F.scatter[1];
      const dx = flow + (random() - 0.5) * F.lean, dy = length * (F.reach[0] + random() * F.reach[1]);
      const v = Math.min(255, Math.round(shade + F.tip * j / HAIRS + (random() - 0.5) * F.noise));
      ctx.strokeStyle = `rgb(${v},${v - F.tint[0]},${v - F.tint[1]})`;
      ctx.lineWidth = F.width[0] + random() * F.width[1];
      ctx.beginPath();
      const offset = a < F.seam ? SIZE : a > SIZE - F.seam ? -SIZE : 0;
      for (const shift of offset ? [0, offset] : [0]) {
        ctx.moveTo(a + shift, b);
        ctx.quadraticCurveTo(a + shift + dx * F.curve[0] + bend, b + dy * F.curve[1], a + shift + dx, b + dy);
      }
      ctx.stroke();
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  return map;
}

// The fabric chart gives both sides of each hem the same UV. Keep the face nearest the camera.
function edgeRows({ color, position, uv }, side) {
  const rows = new Map();
  for (let i = 0; i < position.count; i++) {
    if (!side) {
      if (color.getY(i) !== 0) continue;
      const u = uv.getX(i);
      if (!rows.has(u)) rows.set(u, []);
      rows.get(u).push(i);
      continue;
    }
    if (color.getX(i) > 0 || color.getY(i) === 0 || side * uv.getX(i) <= 0) continue;
    const y = uv.getY(i), prev = rows.get(y);
    if (!prev || side * uv.getX(i) > side * uv.getX(prev[0])) rows.set(y, [i]);
    else if (uv.getX(i) === uv.getX(prev[0])) prev.push(i);
  }
  const along = i => side ? uv.getY(i) : uv.getX(i);
  return [...rows.values()].sort((a, b) => along(a[0]) - along(b[0])).map(pair => {
    const [i, j] = pair.sort((a, b) => position.getZ(b) - position.getZ(a));
    const p = new THREE.Vector3().fromBufferAttribute(position, i);
    const n = p.clone().sub(new THREE.Vector3().fromBufferAttribute(position, j)).normalize();
    return { id: i, p, n };
  });
}

function trim(cup, waist) {
  const attr = cup.geometry.attributes;
  const vertices = [], normals = [], uvs = [], indices = [], joints = [], weights = [];
  const hand = waist ? 1 : Math.sign(attr.position.getX(0));
  for (const side of waist ? [0] : [-1, 1]) {
    const path = edgeRows(attr, side);
    let length = 0;
    for (let i = 0; i < path.length; i++) {
      const { id, p, n } = path[i], a = path[Math.max(0, i - 1)].p, b = path[Math.min(path.length - 1, i + 1)].p;
      length += p.distanceTo(a);
      const across = new THREE.Vector2(b.y - a.y, a.x - b.x).normalize();
      const slope = waist ? WAIST_SLOPE
        : THREE.MathUtils.clamp(-across.dot(n) / Math.max(SLOPE_FLOOR, n.z), -SLOPE_LIMIT, SLOPE_LIMIT);
      const top = waist ? 0 : 1 - THREE.MathUtils.smoothstep(length, 0, TOP);
      const end = waist ? 1 - THREE.MathUtils.smoothstep(Math.min(length, p.distanceTo(path.at(-1).p)), 0, WAIST_TAPER)
                        : 1 - THREE.MathUtils.smoothstep(attr.color.getY(id), 0, END);
      const taper = 1 - END_TAPER * end;
      for (let j = 0; j <= SEGMENTS; j++) {
        const t = j / SEGMENTS, s = 2 * t - 1;
        const shift = taper * (INSET * (1 + TOP_INSET * top) * (side || 1) * hand + WIDTH * s / 2);
        const rise = taper * RISE * (1 - s * s) + Math.max(0, slope * shift) + END_RISE * end;
        const y = p.y + across.y * shift * (1 - TOP_FLAT * top) + top * (TOP_ARCH[0] - TOP_ARCH[1] * s * s);
        const k = vertices.length / 3;
        vertices.push(p.x + across.x * shift, y, p.z + rise);
        normals.push(s * ROLL * across.x + LEAN * n.x, s * ROLL * across.y + LEAN * n.y, 1);
        uvs.push(length / REPEAT + START[0] * side + START[1] * hand, t);
        for (let m = 0; m < 4; m++) {
          joints.push(attr.skinIndex.getComponent(id, m));
          weights.push(attr.skinWeight.getComponent(id, m));
        }
        if (i && j) {
          const h = k - SEGMENTS - 1;
          indices.push(h - 1, h, k, h - 1, k, k - 1);
        }
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(joints, 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(weights, 4));
  geo.setIndex(indices);
  const mesh = new THREE.SkinnedMesh(geo, material);
  mesh.name = "fur_" + cup.name;
  mesh.bind(cup.skeleton, cup.bindMatrix);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

function fleeceMaterial() {
  const made = new THREE.MeshStandardMaterial({
    ...LOOK, map: fleece(), transparent: true, side: THREE.DoubleSide, forceSinglePass: true,
  });
  made.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace("#include <project_vertex>",
      "#include <project_vertex>\n" + nearer("mvPosition", LIFT));
  };
  return made;
}

// pieces names the meshes to trim. waist: one strip along a top hem, where a cup gets one along each side.
export function fur(model, { pieces, waist }) {
  material ??= fleeceMaterial();
  return pieces.map(name => trim(model.getObjectByName(name), waist));
}
