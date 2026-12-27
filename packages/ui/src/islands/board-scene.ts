// The 3D board's scene, imported by BoardViewer only once the figure is near and WebGL works: the rest of the site
// ships none of three.js. The model is the layout exported from EasyEDA Pro as STEP, converted to glTF (cascadio) and
// compressed without loss (gltfpack, meshopt), with the Bluetooth module, which the export has no body for, modeled in
// Blender and joined to it (tools/sjr-btm525.py). The camera moves only while the reader drags it, or presses a key.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

type Triple = readonly [number, number, number];
/** A color in 0 to 255 sRGB, how much of a metal it is, and how rough. */
interface Finish { rgb?: Triple; metal?: number; rough?: number }

const steel: Finish = { rgb: [226, 225, 221], metal: 0.9, rough: 0.32 }, gold: Finish = { rgb: [255, 217, 140], metal: 1, rough: 0.28 };
/** What each material of the export is. EasyEDA makes every one of them bare metal, which renders near-black, and the
 *  solder mask blue; the board is a matte-black design. The ones not named here are plastic, in their own color. */
const finishes: Readonly<Record<string, Finish>> = {
  mat_1: { rgb: [17, 17, 17], rough: 0.8 },             // the solder mask
  mat_0: { rgb: [176, 160, 104], rough: 0.7 },          // the laminate, seen at the rim and in the holes
  mat_2: { rough: 0.8 },                                // the silkscreen
  mat_10: { rgb: [38, 38, 40] }, mat_6: { rgb: [34, 34, 35] }, mat_20: { rgb: [29, 29, 31] },  // packages, header and jack
  mat_9: { rgb: [239, 233, 218] },                      // the ceramic antenna, cyan in the export
  // terminations, leads, contacts, cans, and the shells of the buttons and connectors
  mat_4: steel, mat_7: steel, mat_8: steel, mat_12: steel, mat_13: steel, mat_16: steel, mat_18: steel, mat_21: steel, mat_23: steel, mat_25: steel,
  mat_24: gold, mat_27: gold, mat_30: gold,             // the crystal's rim, the USB and card contacts, the header's pins
};

/** The Bluetooth module's materials: its mask, in the board's own matte black, its gold pads, chips and crystal have their
 *  finishes in the model. */
const modeled = /^SJR_BTM525_/;

/** Gives every part of the export what it is made of: a matte-black mask, bright metal on pads, pins and shells, plastic
 *  elsewhere. The module on it is left as it was modeled. */
export function finish(root: THREE.Object3D) {
  const done = new Map<string, THREE.MeshStandardMaterial>(), size = new THREE.Vector3();
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const was = o.material as THREE.MeshStandardMaterial;
    if (modeled.test(was.name)) return;
    // two of the capacitors are the silkscreen's white: tell their cans by how far they stand off the board
    const can = was.name === 'mat_2' && new THREE.Box3().setFromObject(o).getSize(size).z > 0.004 && size.x < 0.01;
    const key = can ? 'can' : was.name;
    let made = done.get(key);
    if (!made) {
      const { rgb, metal = 0, rough = 0.55 } = can ? steel : finishes[key] ?? {};
      made = was.clone();
      if (rgb) made.color.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
      made.metalness = metal;
      made.roughness = rough;
      done.set(key, made);
    }
    o.material = made;
  });
}

/** The camera that drew the still render, board-34.webp: from 28° to the left and 33° up, five radii away, a 20° lens.
 *  The model starts there, in the frame the still has on the page, so it takes the still's place without a jump. */
export const still = { az: -28, el: 33, out: 5, fov: 20 } as const;

/** Puts the camera on a sphere around the board's middle, looking at it. */
export function look(camera: THREE.PerspectiveCamera, az: number, el: number, dist: number) {
  const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el);
  camera.position.set(dist * Math.cos(e) * Math.sin(a), -dist * Math.cos(e) * Math.cos(a), dist * Math.sin(e));
  camera.lookAt(0, 0, 0);
}

/** The light: a dim room with its ceiling over the board, a lamp from the back left, where the still has its own, and one
 *  straight from below, which only the underside sees. */
export const light: { room: number; lamps: readonly { from: Triple; strength: number }[] } = {
  room: 0.5, lamps: [{ from: [-0.9, 0.55, 1.5], strength: 2.6 }, { from: [0, 0, -1], strength: 3.2 }],
};

/** Loads the model into a canvas over the stage's still render. Resolves once the model is drawn; rejects if it can't be. */
export async function showBoard(stage: HTMLElement, { model, label, describedBy }: { model: string; label: string; describedBy: string }) {
  const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(model, resolve, undefined, reject);
  });

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.92;
  const canvas = renderer.domElement;

  const scene = new THREE.Scene();                     // transparent: the page's ground shows through
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentRotation.x = Math.PI / 2;            // the STEP is Z-up: the board lies in XY, and the room is Y-up
  scene.environmentIntensity = light.room;
  for (const { from, strength } of light.lamps) {
    const lamp = new THREE.DirectionalLight(0xffffff, strength);
    lamp.position.set(...from);
    scene.add(lamp);
  }

  const root = gltf.scene;
  finish(root);
  root.position.sub(new THREE.Box3().setFromObject(root).getCenter(new THREE.Vector3()));
  scene.add(root);
  const radius = new THREE.Box3().setFromObject(root).getBoundingSphere(new THREE.Sphere()).radius;

  const camera = new THREE.PerspectiveCamera(still.fov, 1, 0.001, 10);
  camera.up.set(0, 0, 1);
  const home = () => look(camera, still.az, still.el, still.out * radius);
  home();
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableDamping = false;                       // no inertia: the model moves only while it is dragged
  controls.rotateSpeed = 0.7;
  controls.minDistance = radius * 1.6;
  controls.maxDistance = still.out * radius * 2;
  const render = () => renderer.render(scene, camera);
  controls.addEventListener('change', render);

  const poster = stage.querySelector('img')!;
  const size = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    // the still is larger than the stage, which cuts off its margins (board-viewer.css): cut the camera's frame the same
    camera.setViewOffset(poster.offsetWidth, poster.offsetHeight, -poster.offsetLeft, -poster.offsetTop, w, h);
    render();
  };

  stage.appendChild(canvas);
  size();
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label);
  canvas.setAttribute('aria-describedby', describedBy);
  stage.classList.add('is-live');
  const watch = new ResizeObserver(size);
  watch.observe(stage);

  // the page keeps scrolling over the model: plain wheel scrolls, ctrl/⌘ + wheel (and trackpad pinch) zooms
  const wheel = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) e.stopPropagation(); };
  stage.addEventListener('wheel', wheel, { capture: true });
  canvas.style.touchAction = 'pan-y';                   // on a phone a vertical swipe still scrolls the page

  const up = new THREE.Vector3(0, 0, 1);
  canvas.addEventListener('keydown', (e) => {
    const off = camera.position.clone().sub(controls.target);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') off.applyAxisAngle(up, (e.key === 'ArrowLeft' ? 1 : -1) * 0.17);
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const right = new THREE.Vector3().crossVectors(off, up).normalize();
      const next = off.clone().applyAxisAngle(right, (e.key === 'ArrowUp' ? -1 : 1) * 0.12);
      if (next.z > radius * 0.2) off.copy(next);        // never below the board's plane
    } else if (e.key === '+' || e.key === '=' || e.key === '-') {
      off.multiplyScalar(e.key === '-' ? 1.12 : 1 / 1.12);
      off.setLength(THREE.MathUtils.clamp(off.length(), controls.minDistance, controls.maxDistance));
    } else return;
    e.preventDefault();
    camera.position.copy(controls.target).add(off);
    controls.update();
  });

  return {
    reset: () => { home(); controls.update(); render(); },
    destroy: () => {
      watch.disconnect();
      stage.removeEventListener('wheel', wheel, { capture: true });
      controls.dispose();
      root.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); } });
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      canvas.remove();
      stage.classList.remove('is-live');
    },
  };
}
