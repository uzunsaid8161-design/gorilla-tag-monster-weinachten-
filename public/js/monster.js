// Detailliertes Monster: raue Haut mit Adern, Hörner, Reißzähne, Klauen, Rückenstacheln
import * as THREE from 'three';

const noise = (x, y, z) => Math.sin(x * 11 + Math.sin(y * 7)) * Math.sin(y * 13 + Math.sin(z * 9)) * Math.sin(z * 12 + Math.sin(x * 8));
const std = (o) => new THREE.MeshStandardMaterial(o);
const skin = std({ vertexColors: true, roughness: 0.45, metalness: 0.1 }), horn = std({ color: 0xcfc0a0, roughness: 0.35 }),
  tooth = std({ color: 0xf2ead0, roughness: 0.2 }), mouth = std({ color: 0x14040a, roughness: 0.9 }),
  eye = std({ color: 0xffb000, emissive: 0xff7a00, emissiveIntensity: 2.5 }), pupil = std({ color: 0x050000 });
export const slime = std({ color: 0x66ff2a, emissive: 0x2a9a10, emissiveIntensity: 1.2, roughness: 0.1 });

// verbeulte Kugel: Höhen dunkel/hell, feine leuchtende Adern
function flesh(sx, sy, sz) {
  const geo = new THREE.IcosahedronGeometry(1, 24), p = geo.attributes.position, col = [], v = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const a = noise(v.x, v.y, v.z), b = noise(v.z * 3, v.x * 3, v.y * 3), vein = Math.abs(noise(v.y * 0.7, v.z * 0.7, v.x * 0.7)) < 0.015;
    c.setHex(vein ? 0x7fbf3a : 0x3b2150).multiplyScalar(1 + a * 0.6 + b * 0.35); col.push(c.r, c.g, c.b);
    v.multiplyScalar(1 + a * 0.09 + b * 0.035); p.setXYZ(i, v.x * sx, v.y * sy, v.z * sz);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); return geo;
}
let G;
const geos = () => G ||= { head: flesh(0.22, 0.2, 0.21), jaw: flesh(0.17, 0.08, 0.13), chest: flesh(0.34, 0.26, 0.24), hip: flesh(0.21, 0.2, 0.17), knob: flesh(0.13, 0.11, 0.13),
  spike: new THREE.ConeGeometry(1, 1, 10), ball: new THREE.SphereGeometry(1, 16, 12),
  horn: [-1, 1].map(s => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.12, 0.12, 0], [0.26, 0.24, 0], [0.29, 0.38, -0.05], [0.22, 0.46, -0.14]].map(([x, y, z]) => new THREE.Vector3(x * s, y, z))), 20, 0.03, 8)) };

function add(parent, geo, mat, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, 0, rz); parent.add(m); return m;
}
export function makeMonster(g) {
  const k = geos(), h = g.head, b = g.body;
  h.clear(); b.clear();
  add(h, k.head, skin, 0, 0.02, 0.02); add(h, k.jaw, skin, 0, -0.14, -0.07);
  add(h, k.ball, mouth, 0, -0.075, -0.165, 0.12, 0.045, 0.06);
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.027, big = i === 1 || i === 6 ? 1.7 : 1;
    add(h, k.spike, tooth, x, -0.052 - 0.012 * big, -0.215, 0.011, 0.038 * big, 0.011, Math.PI);
    add(h, k.spike, tooth, x, -0.11 + 0.01 * big, -0.21, 0.01, 0.03 * big, 0.01);
  }
  for (const s of [-1, 1]) {
    add(h, k.ball, eye, s * 0.075, 0.045, -0.19, 0.038, 0.026, 0.022);
    add(h, k.ball, pupil, s * 0.073, 0.045, -0.212, 0.007, 0.022, 0.005);
    add(h, k.knob, skin, s * 0.08, 0.095, -0.165, 0.75, 0.3, 0.5, 0, s * 0.35);   // Brauen
    add(h, k.horn[s < 0 ? 0 : 1], horn, 0, 0, 0);
    add(h, k.spike, horn, s * 0.22, 0.46 - 0.001, -0.14, 0.001);
    add(b, k.knob, skin, s * 0.27, -0.2, 0.04, 1.2);
    add(b, k.spike, horn, s * 0.33, -0.09, 0.05, 0.045, 0.17, 0.045, 0, -s * 0.6);
  }
  add(b, k.chest, skin, 0, -0.3, 0.04); add(b, k.hip, skin, 0, -0.52, 0.06);
  for (let i = 0; i < 6; i++) add(b, k.spike, horn, 0, -0.12 - i * 0.085, 0.27 - i * i * 0.004, 0.035, 0.16 - i * 0.015, 0.035, 1.3);
  for (const hand of g.hands) for (let i = 0; i < 4; i++) add(hand, k.spike, horn, (i - 1.5) * 0.042, -0.02, -0.175, 0.016, 0.09, 0.016, -Math.PI / 2 - 0.3);
  g.fur.color.setHex(0x3b2150); g.back.color.setHex(0x3b2150); g.skin.color.setHex(0x241232);
  // Halsstumpf mit Schleim, erst beim Abreißen sichtbar
  const stump = new THREE.Group(); b.add(stump); stump.visible = false;
  add(stump, k.ball, slime, 0, -0.09, 0.01, 0.11, 0.035, 0.11);
  for (let i = 0; i < 7; i++) add(stump, k.ball, slime, Math.cos(i) * 0.09, -0.13 - (i % 3) * 0.03, Math.sin(i) * 0.09, 0.018, 0.05, 0.018);
  return stump;
}
