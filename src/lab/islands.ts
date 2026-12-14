import * as THREE from 'three';
import type { Kit } from './world';

/** Height of the grass on every island (sea level is y = 0). */
export const TOP = 1.75;

export const C = {
  white: '#f4f1ea',
  paper: '#fafafa',
  cream: '#f3e6cc',
  cobalt: '#2f5bd3',
  lime: '#c6ff3d',
  red: '#e2483d',
  dark: '#2a2f3a',
  ink: '#1c1f26',
  grey: '#9aa3ad',
  concrete: '#b9b4aa',
  wood: '#9a6a43',
  woodDark: '#6e4a2f',
  brick: '#b8583f',
  teal: '#3bb3a8',
  glass: '#9fd3f0',
  yellow: '#ffd34d',
  mustard: '#e9b949',
  orange: '#ff8a3d',
  purple: '#714b67',
  green: '#2fa36b',
};

export interface IslandDef {
  id: string;
  /** Sand radius. */
  r: number;
  /** Height of the floating name label. */
  labelY: number;
  build: (k: Kit) => void;
}

/* ---------- Small reusable props ---------- */

function wheel(k: Kit, x: number, y: number, z: number, r = 0.33) {
  const m = k.cyl(r, r, 0.25, C.ink, x, 0, z, 8);
  m.rotation.z = Math.PI / 2;
  m.position.y = y;
}

/** A sign board on a post, facing +z. Returns the board's front z for decorations. */
function sign(k: Kit, x: number, z: number, w: number, h: number, color = C.paper) {
  k.box(0.14, 1.4, 0.14, C.woodDark, x, k.T, z);
  k.box(w, h, 0.12, color, x, k.T + 1.3, z);
  return z + 0.07;
}

/* ---------- One builder per island. Local +z faces the visitor's camera. ---------- */

function home(k: Kit) {
  const T = k.T;
  k.house(-0.5, -1.8, 5.8, 4.6, 3, C.cream, C.cobalt, { door: C.red });
  k.box(0.7, 1.8, 0.7, C.brick, 1.3, T + 3.4, -2.6); // chimney
  // Flag with my colours
  k.cyl(0.07, 0.07, 5.2, C.white, -4.4, T, 1.6, 5);
  k.box(1.7, 1.05, 0.06, C.lime, -3.55, T + 4.0, 1.6);
  k.box(0.5, 0.5, 0.07, C.cobalt, -3.55, T + 4.28, 1.6);
  // Desk with a laptop on the lawn
  k.box(1.7, 0.12, 1.0, C.wood, 3.2, T + 0.78, 1.8);
  for (const [dx, dz] of [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]]) k.box(0.08, 0.78, 0.08, C.woodDark, 3.2 + dx, T, 1.8 + dz);
  k.box(0.9, 0.05, 0.6, C.dark, 3.2, T + 0.9, 1.85);
  const screen = k.box(0.9, 0.55, 0.05, k.world.screenMat, 3.2, T + 0.92, 1.55);
  screen.rotation.x = -0.25;
  // Vegetable rows
  for (let i = 0; i < 3; i++) {
    k.box(2.6, 0.22, 0.45, C.woodDark, -3.4, T, 3.6 + i * 0.85);
    for (let j = 0; j < 4; j++) k.ball(0.22, '#4f9c4a', -4.4 + j * 0.65, T + 0.35, 3.6 + i * 0.85);
  }
  k.tree(4.8, -3.2, 'round', 1.1);
  k.tree(-5.2, -2.4, 'pine', 1.15);
  k.tree(5.6, 1.4, 'pink', 0.9);
  k.lamp(1.8, 3.4);
  k.lamp(-1.8, 1.2);
}

function triage(k: Kit) {
  const T = k.T;
  k.sub(-0.4, T, -1.8, 0, () => {
    k.box(9, 4.6, 5.4, C.white, 0, 0, 0);
    k.box(9.1, 0.45, 5.5, C.cobalt, 0, 2.15, 0);
    k.box(9.3, 0.3, 5.7, '#d8d4cc', 0, 4.6, 0);
    for (const y of [0.9, 3.0]) for (const x of [-3.4, -2.1, 2.1, 3.4]) k.win(x, y, 2.72);
    for (const y of [0.9, 3.0]) for (const z of [-1.6, 0, 1.6]) k.win(4.52, y, z, Math.PI / 2);
    k.box(2.4, 2.1, 0.12, C.glass, 0, 0, 2.72);
    k.box(3.4, 0.2, 1.6, C.white, 0, 2.1, 3.4);
    k.box(0.15, 2.1, 0.15, C.grey, -1.5, 0, 4.0);
    k.box(0.15, 2.1, 0.15, C.grey, 1.5, 0, 4.0);
    // Red cross on the facade
    k.box(1.5, 0.45, 0.12, C.red, 0, 3.4, 2.76);
    k.box(0.45, 1.5, 0.12, C.red, 0, 2.9, 2.76);
    // Helipad
    k.cyl(1.7, 1.7, 0.08, C.dark, 2.4, 4.9, 0, 16);
    k.box(0.18, 0.03, 1.2, C.white, 1.95, 4.98, 0);
    k.box(0.18, 0.03, 1.2, C.white, 2.85, 4.98, 0);
    k.box(0.9, 0.03, 0.18, C.white, 2.4, 4.98, 0);
  });
  // Ambulance
  k.sub(4.9, T, 3.3, -0.5, () => {
    k.box(1.7, 1.6, 2.6, C.paper, 0, 0.35, -0.4);
    k.box(1.7, 1.1, 1.0, C.paper, 0, 0.35, 1.4);
    k.box(1.5, 0.45, 0.05, C.glass, 0, 0.95, 1.92);
    k.box(1.74, 0.25, 3.62, C.red, 0, 0.85, 0.1);
    k.box(0.4, 0.16, 0.3, C.red, -0.3, 1.95, -0.2);
    k.box(0.4, 0.16, 0.3, C.cobalt, 0.3, 1.95, -0.2);
    for (const x of [-0.85, 0.85]) for (const z of [-1.1, 1.2]) wheel(k, x, 0.33, z);
  });
  // Three agents orbiting the hospital, linked to each other
  const orbit = k.dyn(-0.4, T + 6.6, -1.8, () => {
    const pts: THREE.Vector3[] = [];
    [C.lime, '#7aa2ff', C.white].forEach((col, i) => {
      const a = (i * Math.PI * 2) / 3;
      const p = new THREE.Vector3(Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4);
      pts.push(p);
      k.ball(0.4, k.world.glowing(col), p.x, p.y, p.z, 1);
    });
    pts.push(pts[0].clone());
    k.g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), k.world.linkMat));
  });
  k.anim((t) => {
    orbit.rotation.y = t * 0.6;
    orbit.position.y = T + 6.6 + Math.sin(t * 1.4) * 0.25;
  });
  k.tree(-6, 1.6, 'round', 1);
  k.tree(-5.8, -4.4, 'pine', 1.1);
  k.tree(5.8, -4, 'round', 0.9);
  k.lamp(-2.6, 3.9);
  k.lamp(2.2, 4.6);
}

function clinical(k: Kit) {
  const T = k.T;
  k.box(6.5, 3.2, 4.6, '#eef3f6', -1, T, -2.2);
  k.box(6.6, 0.35, 4.7, C.teal, -1, T + 2.55, -2.2);
  for (const x of [-3.4, -2.1, 0.1, 1.4]) k.win(x, 1.0, 0.12);
  k.box(1, 1.8, 0.1, C.teal, -1, T, 0.12);
  k.add(new THREE.SphereGeometry(2.1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), C.glass, -0.6, T + 3.2, -2.4);
  k.cyl(0.06, 0.06, 1.4, C.grey, -0.6, T + 5.2, -2.4, 5);
  // A big pill: half lime, half white
  k.sub(3.6, T + 0.85, 2.4, 0.5, () => {
    const a = k.cyl(0.85, 0.85, 1.6, C.lime, -0.8, 0, 0, 10);
    a.rotation.z = Math.PI / 2;
    a.position.y = 0;
    const b = k.cyl(0.85, 0.85, 1.6, C.paper, 0.8, 0, 0, 10);
    b.rotation.z = Math.PI / 2;
    b.position.y = 0;
    k.ball(0.85, C.lime, -1.6, 0, 0, 1);
    k.ball(0.85, C.paper, 1.6, 0, 0, 1);
  });
  // "Criterion met" sign with a check mark
  const fz = sign(k, -4.6, 2.6, 1.7, 1.3);
  const c1 = k.box(0.22, 0.55, 0.06, C.green, -4.9, T + 1.75, fz);
  c1.rotation.z = 0.7;
  const c2 = k.box(0.22, 0.95, 0.06, C.green, -4.45, T + 1.75, fz);
  c2.rotation.z = -0.6;
  // Stacks of trial documents
  for (let i = 0; i < 4; i++) k.box(1.1, 0.12, 1.4, i % 2 ? C.paper : '#e9eef2', 3.6 + (i % 2) * 0.08, T + i * 0.12, -1.2);
  k.tree(-5.6, -2.2, 'pink', 1);
  k.tree(5, -4.2, 'pink', 0.9);
  k.tree(1.4, 4.4, 'round', 0.75);
  k.lamp(-2.4, 3.6);
}

function footage(k: Kit) {
  const T = k.T;
  k.house(-0.4, -2.2, 7, 5, 3.2, '#3a3f4b', C.ink, { door: C.mustard, doorW: 2.6, doorH: 2.4, windows: false });
  k.box(3.2, 0.6, 0.1, C.mustard, -0.4, T + 4.0, 0.62);
  // Clapperboard
  k.sub(-4.4, T, 2.0, 0.5, () => {
    k.box(2.4, 1.7, 0.2, C.ink, 0, 0, 0);
    for (const y of [0.45, 0.9, 1.3]) k.box(2.0, 0.05, 0.03, C.white, 0, y, 0.11);
    const bar = k.sub(-1.2, 1.75, 0, 0, () => {
      for (let i = 0; i < 6; i++) k.box(0.4, 0.32, 0.2, i % 2 ? C.ink : C.white, 0.2 + i * 0.4, 0, 0);
    });
    bar.rotation.z = 0.28;
  });
  // Film camera on a tripod, reels turning
  k.sub(3.6, T, 1.8, -0.4, () => {
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const leg = k.box(0.09, 2.1, 0.09, C.ink, Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45);
      leg.rotation.set(Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22);
    }
    k.box(0.9, 0.75, 1.5, C.dark, 0, 2.0, 0);
    const lens = k.cyl(0.26, 0.3, 0.6, C.ink, 0, 0, 0.95, 10);
    lens.rotation.x = Math.PI / 2;
    lens.position.y = 2.38;
    const reels = k.dyn(0, 3.25, 0, () => {
      for (const z of [-0.45, 0.4]) {
        const r = k.cyl(0.5, 0.5, 0.14, C.ink, 0, 0, z, 10);
        r.rotation.z = Math.PI / 2;
        r.position.y = 0;
      }
    });
    k.anim((t) => (reels.children.forEach((c) => (c.rotation.x = t * 2))));
  });
  // Outdoor screen with colour bars
  k.sub(4.4, T, -3.6, -0.55, () => {
    k.box(0.15, 1.2, 0.15, C.ink, -1.4, 0, 0);
    k.box(0.15, 1.2, 0.15, C.ink, 1.4, 0, 0);
    k.box(3.6, 2.2, 0.2, C.ink, 0, 1.2, 0);
    ['#f4f1ea', '#ffd34d', '#3bb3a8', '#58c46a', '#d062c9', '#e2483d'].forEach((col, i) =>
      k.box(0.52, 1.8, 0.05, k.world.glowing(col, 0.35), -1.3 + i * 0.52, 1.4, 0.11),
    );
  });
  k.tree(-5.6, -2.6, 'autumn', 1);
  k.tree(5.8, 0.6, 'autumn', 0.85);
  k.lamp(-1.6, 3.6);
}

function xai(k: Kit) {
  const T = k.T;
  // Bridge: two piers and a deck
  k.box(1.5, 5, 1.5, C.concrete, -3.2, T, -1.4);
  k.box(1.5, 5, 1.5, C.concrete, 3.2, T, -1.4);
  k.box(11, 0.6, 2.8, '#cfcac0', 0, T + 5, -1.4);
  k.box(11, 0.5, 0.1, '#8b8f96', 0, T + 5.6, -0.05);
  k.box(11, 0.5, 0.1, '#8b8f96', 0, T + 5.6, -2.75);
  // Heat map on the left pier, framed by a detection box
  const fz = -1.4 + 0.76;
  k.box(1.25, 1.7, 0.04, k.world.glowing(C.yellow, 0.25), -3.2, T + 1.5, fz);
  k.box(0.85, 1.05, 0.05, k.world.glowing(C.orange, 0.35), -3.2, T + 1.8, fz + 0.01);
  k.box(0.45, 0.55, 0.06, k.world.glowing(C.red, 0.45), -3.15, T + 2.05, fz + 0.02);
  for (const [w, h, x, y] of [[1.6, 0.07, 0, 3.4], [1.6, 0.07, 0, 1.3], [0.07, 2.1, -0.77, 1.3], [0.07, 2.1, 0.77, 1.3]] as const)
    k.box(w, h, 0.05, C.lime, -3.2 + x, T + y, fz + 0.05);
  // Crack on the right pier
  [[3.1, 1.2, 0.4], [3.25, 1.75, -0.45], [3.1, 2.3, 0.35], [3.2, 2.85, -0.3]].forEach(([x, y, rz]) => {
    const c = k.box(0.08, 0.62, 0.06, C.ink, x, T + y, fz + 0.01);
    c.rotation.z = rz;
  });
  // Inspection drone with a scanning cone
  const drone = k.dyn(1.2, T + 3.6, 2.6, () => {
    k.box(0.8, 0.25, 0.8, C.dark, 0, -0.12, 0);
    for (const [dx, dz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) {
      k.box(0.08, 0.06, 0.08, C.ink, dx / 2, 0, dz / 2);
      const rotor = k.cyl(0.38, 0.38, 0.03, C.grey, dx, 0.08, dz, 8);
      rotor.userData.rotor = true;
    }
    k.ball(0.1, k.world.glowing(C.lime), 0, -0.05, 0.42, 0);
    const len = 4.8;
    const geo = new THREE.ConeGeometry(1.2, len, 16, 1, true).translate(0, -len / 2, 0);
    const cone = new THREE.Mesh(geo, k.world.scanMat);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(-4.4, -1.6, -2.4).normalize());
    k.g.add(cone);
  });
  k.anim((t) => {
    drone.position.y = T + 3.6 + Math.sin(t * 1.6) * 0.25;
    drone.children.forEach((c) => c.userData.rotor && (c.rotation.y = t * 18));
  });
  for (const x of [-1, 0.2]) {
    k.cone(0.32, 0.75, C.orange, x, T, 3.4, 8);
    k.cyl(0.2, 0.24, 0.14, C.white, x, T + 0.3, 3.4, 8);
  }
  k.tree(-5.8, 1.8, 'pine', 1);
  k.tree(5.8, 2.2, 'pine', 0.9);
  k.tree(-1, -5.6, 'pine', 1.05);
  k.rock(4.4, 4.4, 0.8);
}

function eurocode(k: Kit) {
  const T = k.T;
  k.sub(0, T, -1.8, 0, () => {
    k.box(7.6, 0.25, 5.4, '#d9d4c7', 0, 0, 0);
    k.box(7.2, 0.25, 5.0, '#e6e1d4', 0, 0.25, 0);
    k.box(6, 3.2, 3.4, '#f3ead7', 0, 0.5, -0.6);
    for (const x of [-2.6, -1.3, 0, 1.3, 2.6]) k.cyl(0.22, 0.26, 3.2, '#fbf7ee', x, 0.5, 1.7, 8);
    k.box(6.8, 0.45, 4.6, '#efe6d2', 0, 3.7, 0);
    k.prism(7, 1.4, 4.6, '#e6dcc6', 0, 4.15, 0);
    k.box(1, 1.8, 0.08, C.woodDark, 0, 0.5, 1.12);
    for (const x of [-2, 2]) k.win(x, 1.5, 1.12);
  });
  // Giant books
  k.sub(4.4, T, 2.6, 0, () => {
    [C.cobalt, C.lime, C.red, C.teal].forEach((col, i) => {
      const b = k.box(2 - i * 0.15, 0.45, 2.6 - i * 0.2, col, 0, i * 0.45, 0);
      b.rotation.y = (i % 2 ? 0.25 : -0.15) + i * 0.05;
      k.box(1.9 - i * 0.15, 0.36, 0.05, C.paper, 0, i * 0.45 + 0.05, 1.3 - i * 0.1).rotation.y = b.rotation.y;
    });
  });
  // Steel I-beam (Eurocode is about structural design)
  k.sub(-4.2, T, 2.8, 0.45, () => {
    k.box(3.6, 0.15, 1.1, '#7d8794', 0, 0, 0);
    k.box(3.6, 0.9, 0.15, '#7d8794', 0, 0.15, 0);
    k.box(3.6, 0.15, 1.1, '#7d8794', 0, 1.05, 0);
  });
  k.tree(-5.8, -2.8, 'round', 1);
  k.tree(5.6, -3.4, 'pine', 1.1);
  k.lamp(-1.8, 3.8);
  k.lamp(1.8, 3.8);
}

function report(k: Kit) {
  const T = k.T;
  k.box(6.2, 3.6, 4.6, C.brick, -0.6, T, -2);
  k.box(6.5, 0.35, 4.9, '#9c4632', -0.6, T + 3.6, -2);
  for (const y of [0.9, 2.4]) for (const x of [-2.9, -1.6, 0.4, 1.7]) k.win(x, y, 0.32);
  k.box(1, 1.8, 0.1, C.woodDark, -0.6, T, 0.32);
  k.box(2, 0.15, 0.9, C.cobalt, -0.6, T + 2, 0.7);
  k.box(1.2, 0.7, 1, C.grey, 1.2, T + 3.95, -3);
  // Reports on a pallet
  k.box(1.8, 0.25, 1.4, C.wood, 3.6, T, 2.2);
  k.box(1.6, 1.1, 1.2, C.paper, 3.6, T + 0.25, 2.2);
  k.box(1.62, 0.07, 1.22, C.cobalt, 3.6, T + 1.35, 2.2);
  // Chart sign
  const fz = sign(k, -4.6, 2.4, 1.8, 1.4);
  [0.35, 0.65, 1.0].forEach((h, i) => k.box(0.3, h, 0.05, i === 2 ? C.lime : C.cobalt, -5.15 + i * 0.55, T + 1.45, fz));
  // Pages flying out of the roof, generated one after another
  const sheets = k.dyn(-0.6, T + 4.0, -2, () => {
    for (let i = 0; i < 7; i++) k.box(0.9, 0.03, 1.2, C.paper, 0, 0, 0);
  });
  k.anim((t) => {
    sheets.children.forEach((s, i) => {
      const ph = (t * 0.18 + i / 7) % 1;
      const a = ph * Math.PI * 2.4 + i;
      s.position.set(Math.cos(a) * (1 + ph * 2), ph * 6, Math.sin(a) * (1 + ph * 2));
      s.rotation.set(Math.sin(t + i) * 0.6, a, Math.cos(t * 1.3 + i) * 0.4);
      s.scale.setScalar(Math.sin(ph * Math.PI) * 1.1 + 0.01);
    });
  });
  k.tree(-5.4, -2.6, 'autumn', 1);
  k.tree(5.2, -2.8, 'autumn', 0.9);
  k.lamp(1.6, 3.6);
}

function episodle(k: Kit) {
  const T = k.T;
  // Giant retro TV with a question mark
  k.sub(-2.6, T, -1.8, 0.25, () => {
    for (const [x, z] of [[-1.7, -1], [1.7, -1], [-1.7, 1], [1.7, 1]]) k.box(0.2, 0.6, 0.2, C.dark, x, 0, z);
    k.box(4.4, 3.2, 2.6, C.mustard, 0, 0.6, 0);
    k.box(3.2, 2.3, 0.08, k.world.screenMat, -0.3, 1.05, 1.3);
    k.box(0.45, 0.45, 0.1, C.dark, 1.72, 2.6, 1.32);
    k.box(0.45, 0.45, 0.1, C.dark, 1.72, 1.8, 1.32);
    for (const [x, y, w, h] of [[-0.3, 2.85, 0.9, 0.22], [0.08, 2.5, 0.22, 0.55], [-0.3, 2.15, 0.22, 0.4], [-0.3, 1.45, 0.22, 0.22], [-0.68, 2.62, 0.22, 0.3]] as const)
      k.box(w, h, 0.06, k.world.glowing(C.lime, 0.6), x, y, 1.36);
    const a1 = k.box(0.07, 1.6, 0.07, C.dark, -0.6, 3.75, 0);
    a1.rotation.z = 0.5;
    const a2 = k.box(0.07, 1.6, 0.07, C.dark, 0.6, 3.75, 0);
    a2.rotation.z = -0.5;
  });
  // Ferris wheel
  k.sub(3.6, T, -2.8, 0, () => {
    for (const x of [-0.8, 0.8]) for (const z of [-0.55, 0.55]) {
      const s = k.box(0.18, 4.6, 0.18, C.white, x, 0, z);
      s.rotation.z = x < 0 ? -0.18 : 0.18;
    }
  });
  const gondolas: THREE.Object3D[] = [];
  const wheelG = k.dyn(3.6, T + 4.4, -2.8, () => {
    k.add(new THREE.TorusGeometry(2.6, 0.09, 4, 28), C.red, 0, 0, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const sp = k.box(0.07, 2.6, 0.07, C.white, Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3);
      sp.position.set(Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0);
      sp.rotation.z = a - Math.PI / 2;
      k.ball(0.11, k.world.lampMat, Math.cos(a + Math.PI / 8) * 2.6, Math.sin(a + Math.PI / 8) * 2.6, 0, 0);
      const g = k.sub(Math.cos(a) * 2.6, 0, 0, 0, () => k.box(0.6, 0.5, 0.55, [C.lime, C.cobalt, C.yellow, C.teal][i % 4], 0, -0.55, 0));
      g.position.y = Math.sin(a) * 2.6;
      gondolas.push(g);
    }
  });
  k.anim((t) => {
    wheelG.rotation.z = t * 0.25;
    gondolas.forEach((g) => (g.rotation.z = -wheelG.rotation.z));
  });
  // Striped tent
  k.cyl(1.3, 1.3, 1.1, C.white, 3.4, T, 3.2, 10);
  k.cone(1.65, 1.5, C.red, 3.4, T + 1.1, 3.2, 10);
  k.box(0.04, 0.6, 0.04, C.dark, 3.4, T + 2.6, 3.2);
  k.box(0.4, 0.25, 0.03, C.lime, 3.6, T + 2.95, 3.2);
  k.tree(-5.6, 2.2, 'palm', 1);
  k.tree(0.4, 4.6, 'palm', 0.85);
  k.lamp(-1.8, 3.4);
  k.lamp(5.8, 0.6);
}

function odoo(k: Kit) {
  const T = k.T;
  k.box(7.4, 3.2, 4.8, '#ded8cf', -0.6, T, -2);
  for (let i = 0; i < 3; i++) k.prism(2.46, 1.3, 4.8, C.purple, -0.6 - 2.46 + i * 2.46, T + 3.2, -2);
  k.box(2.2, 2.4, 0.08, '#8b8f96', -2.2, T, 0.42);
  for (let i = 0; i < 5; i++) k.box(2.2, 0.05, 0.05, C.grey, -2.2, T + 0.4 + i * 0.45, 0.47);
  for (const x of [1.6, 2.6]) k.win(x, 2.2, 0.42);
  // Chimney with smoke
  k.cyl(0.5, 0.65, 6.6, C.brick, 2.4, T, -3.4, 8);
  k.cyl(0.53, 0.53, 0.4, C.white, 2.4, T + 5.4, -3.4, 8);
  const smoke = k.dyn(2.4, T + 6.8, -3.4, () => {
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 0), k.world.smokeMat);
      k.g.add(m);
    }
  });
  k.anim((t) => {
    smoke.children.forEach((s, i) => {
      const ph = (t * 0.22 + i / 5) % 1;
      s.position.set(ph * 2.2, ph * 5, Math.sin(ph * 6 + i) * 0.3);
      s.scale.setScalar(0.5 + ph * 1.8);
      s.rotation.set(ph * 3, i, 0);
    });
  });
  // Two meshing gears on the facade
  const gear = (x: number, y: number, r: number, teeth: number, col: string) =>
    k.dyn(x, y, 0.55, () => {
      const hub = k.cyl(r, r, 0.3, col, 0, 0, 0, 12);
      hub.rotation.x = Math.PI / 2;
      hub.position.y = 0;
      k.cyl(r * 0.3, r * 0.3, 0.34, C.white, 0, 0, 0, 8).rotation.x = Math.PI / 2;
      for (let i = 0; i < teeth; i++) {
        const a = (i * Math.PI * 2) / teeth;
        const tooth = k.box(0.32, 0.38, 0.3, col, 0, 0, 0);
        tooth.position.set(Math.cos(a) * (r + 0.12), Math.sin(a) * (r + 0.12), 0);
        tooth.rotation.z = a;
      }
    });
  const g1 = gear(1.0, T + 1.3, 0.85, 10, C.purple);
  const g2 = gear(2.55, T + 2.05, 0.55, 7, C.lime);
  k.anim((t) => {
    g1.rotation.z = t * 0.7;
    g2.rotation.z = -t * 0.7 * (10 / 7) + 0.2;
  });
  // Crates
  k.box(1.1, 1.1, 1.1, C.wood, -4.8, T, 2.2);
  k.box(1.1, 1.1, 1.1, C.wood, -3.6, T, 2.5);
  k.box(1.0, 1.0, 1.0, '#b78557', -4.2, T + 1.1, 2.35).rotation.y = 0.4;
  k.tree(-5.8, -2.2, 'pine', 1.1);
  k.tree(5.4, -0.4, 'pine', 0.9);
  k.lamp(1.6, 3.6);
}

function medis(k: Kit) {
  const T = k.T;
  // Glass office tower
  k.box(4, 8.5, 4, '#5f8fc9', -1.2, T, -2.2);
  for (let y = 1.7; y < 8.6; y += 1.7) k.box(4.1, 0.15, 4.1, C.white, -1.2, T + y - 0.15, -2.2);
  for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) k.box(0.2, 8.5, 0.2, C.white, -1.2 + dx, T, -2.2 + dz);
  for (let f = 0; f < 5; f++) {
    for (const x of [-1.2, 0]) k.win(-1.2 + x + 0.6, 0.45 + f * 1.7, -0.17);
    for (const z of [-0.6, 0.6]) k.win(0.83, 0.45 + f * 1.7, -2.2 + z, Math.PI / 2);
  }
  // Pharmacy sign on the roof
  k.box(2.4, 1.2, 0.25, C.green, -1.2, T + 8.6, -0.6);
  k.box(0.75, 0.22, 0.05, C.white, -1.2, T + 9.09, -0.46);
  k.box(0.22, 0.75, 0.05, C.white, -1.2, T + 8.83, -0.46);
  // Low white wing
  k.box(4.2, 2.4, 3.4, C.white, 3.0, T, -1.6);
  for (const x of [2.0, 3.0, 4.0]) k.win(x, 1.0, 0.12);
  // Flask sculpture
  k.cyl(0.75, 1.1, 0.7, C.lime, 3.6, T, 2.8, 8);
  k.cyl(0.35, 0.75, 0.8, '#bfe6f5', 3.6, T + 0.7, 2.8, 8);
  k.cyl(0.3, 0.3, 0.7, '#bfe6f5', 3.6, T + 1.5, 2.8, 8);
  // Dashboard screen (the employee & task tracking app)
  const fz = sign(k, -4.6, 2.2, 2.2, 1.4, C.ink);
  [0.5, 0.8, 0.35, 1.0].forEach((h, i) => k.box(0.3, h, 0.04, k.world.glowing(i === 3 ? C.lime : '#7aa2ff', 0.5), -5.3 + i * 0.45, T + 1.45, fz));
  k.tree(-5.6, -2.6, 'round', 1);
  k.tree(5.6, -4.2, 'pink', 0.9);
  k.lamp(0.6, 3.6);
}

function lighthouse(k: Kit) {
  const T = k.T;
  const x = -1.6;
  const z = -1.8;
  for (let i = 0; i < 5; i++) {
    const r0 = 1.6 - i * 0.1;
    k.cyl(r0 - 0.1, r0, 1.8, i % 2 ? C.cobalt : C.white, x, T + i * 1.8, z, 12);
  }
  for (const y of [2.6, 4.4, 6.2]) k.win(x, y, z + 1.36);
  k.cyl(1.6, 1.6, 0.25, C.dark, x, T + 9, z, 12);
  k.cyl(0.9, 0.9, 1.2, k.world.lampMat, x, T + 9.25, z, 10);
  k.cone(1.25, 1.1, C.red, x, T + 10.45, z, 10);
  k.ball(0.15, C.dark, x, T + 11.6, z, 0);
  k.glow(x, T + 9.85, z, 9);
  const beam = k.dyn(x, T + 9.85, z, () => {
    for (const dir of [1, -1]) {
      const len = 36;
      const geo = new THREE.ConeGeometry(4, len, 20, 1, true).translate(0, -len / 2, 0);
      const m = new THREE.Mesh(geo, k.world.beamMat);
      m.rotation.z = (dir * Math.PI) / 2;
      k.g.add(m);
    }
  });
  k.anim((t) => (beam.rotation.y = t * 0.55));
  k.house(3.4, -2.6, 3.8, 3.2, 2.4, C.white, C.red, { door: C.cobalt });
  // Mailbox: this is where you write to me
  k.box(0.15, 1.1, 0.15, C.woodDark, 2.0, T, 3.2);
  k.box(0.55, 0.5, 0.85, C.red, 2.0, T + 1.1, 3.2);
  k.box(0.06, 0.45, 0.16, C.lime, 2.32, T + 1.3, 3.0);
  k.rock(-5.4, 2.6, 1);
  k.rock(-4.6, 3.8, 0.6);
  k.tree(5.4, 0.8, 'pine', 0.9);
  k.lamp(0, 3.2);
}

/** Tour order: the overview (home), nine projects, then the lighthouse (contact). */
export const ISLANDS: IslandDef[] = [
  { id: 'home', r: 10.5, labelY: 11, build: home },
  { id: 'triage-agents', r: 12, labelY: 12.5, build: triage },
  { id: 'clinical-trial-matcher', r: 10.5, labelY: 10.5, build: clinical },
  { id: 'footage-finder', r: 10.5, labelY: 10, build: footage },
  { id: 'xai-defects', r: 11, labelY: 11.5, build: xai },
  { id: 'eurocode-rag', r: 10.5, labelY: 10, build: eurocode },
  { id: 'report-automation', r: 10, labelY: 11.5, build: report },
  { id: 'episodle', r: 11, labelY: 11.5, build: episodle },
  { id: 'odoo-maintenance', r: 11, labelY: 12.5, build: odoo },
  { id: 'medis-portal', r: 10, labelY: 13.5, build: medis },
  { id: 'contact', r: 10.5, labelY: 15.5, build: lighthouse },
];
