// A planetary gearbox, generated and driven entirely by code: no model file, no baked animation.
// The ring is fixed, scrolling turns the sun gear, and every other angle is solved from it.
// Frames are drawn only when something changes, so an idle page costs nothing.
import {
  ACESFilmicToneMapping, Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group,
  LatheGeometry, MathUtils, Mesh, MeshStandardMaterial, Path, PCFShadowMap, PerspectiveCamera, PMREMGenerator,
  Scene, Shape, Vector2, Vector3, WebGLRenderer, type BufferGeometry, type Material,
} from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const TAU = Math.PI * 2;
const MODULE = 0.1;
const SUN = 18, PLANET = 18, RING = SUN + 2 * PLANET; // tooth counts
const PLANETS = 3; // (SUN + RING) / PLANETS is whole, so three planets can be spaced evenly
const radius = (teeth: number) => (teeth * MODULE) / 2;
const ORBIT = radius(SUN) + radius(PLANET);

/** Points around a gear. `internal` makes the teeth point inward, for the ring. */
function toothPoints(teeth: number, internal = false) {
  const r = radius(teeth), s = internal ? -1 : 1;
  const profile = [[-0.36, -1.2], [-0.245, 0], [-0.13, 0.95], [0.13, 0.95], [0.245, 0], [0.36, -1.2]] as const;
  const pts: Vector2[] = [];
  for (let i = 0; i < teeth; i++)
    for (const [a, h] of profile) {
      const angle = ((i + a) / teeth) * TAU, R = r + s * h * MODULE;
      pts.push(new Vector2(Math.cos(angle) * R, Math.sin(angle) * R));
    }
  return pts;
}

function hole(x: number, y: number, r: number) {
  const p = new Path();
  p.absarc(x, y, r, 0, TAU, true);
  return p;
}
function disc(r: number) {
  const s = new Shape();
  s.absarc(0, 0, r, 0, TAU, false);
  return s;
}
function extrude(shape: Shape, depth: number, bevel = 0.025, curveSegments = 24) {
  const g = new ExtrudeGeometry(shape, {
    depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments,
  });
  return toCreasedNormals(g.translate(0, 0, -depth / 2 + bevel), 0.4); // round faces smooth, edges crisp
}
const around = (n: number, r: number, phase = 0) =>
  Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU + phase) * r, Math.sin((i / n) * TAU + phase) * r] as const);

/** Let the browser handle input and painting between steps of the setup. */
const pause = () => new Promise<void>((done) => setTimeout(done));

export async function mount(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true }); // throws if WebGL is missing
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.65;
  pmrem.dispose();
  const key = new DirectionalLight(0xffffff, 2.6);
  key.position.set(-4, 9, 8);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(innerWidth < 720 ? 1024 : 2048);
  key.shadow.normalBias = 0.06;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
  scene.add(key);

  const mat = (color: string, metalness: number, roughness: number) =>
    new MeshStandardMaterial({ color: new Color(color), metalness, roughness });
  const steel = mat('#c3cbc8', 0.9, 0.34);
  const dark = mat('#4a5552', 0.85, 0.42);
  const bronze = mat('#c9964a', 0.9, 0.35);

  // The painted parts take their colours from the stylesheet
  const css = getComputedStyle(root);
  const enamel = mat(css.getPropertyValue('--casing').trim(), 0, 0.32);
  const moving = mat(css.getPropertyValue('--gear').trim(), 0, 0.4);

  const machine = new Group();
  scene.add(machine);
  const add = (parent: Group, geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0) => {
    const m = new Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const rod = (r: number, length: number, sides = 48) => new CylinderGeometry(r, r, length, sides).rotateX(Math.PI / 2);
  const lathe = (pts: [number, number][]) => 
    toCreasedNormals(new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), 72).rotateX(Math.PI / 2), 0.4);
  const part = () => {
    const g = new Group();
    machine.add(g);
    return g;
  };

  await pause();
  const boltSpots = around(8, 3.16, TAU / 16);

  // Fixed ring: enamel casing outside, steel teeth inside
  const ring = part();
  const casing = disc(3.42);
  casing.holes.push(hole(0, 0, 2.92), ...boltSpots.map(([x, y]) => hole(x, y, 0.1)));
  add(ring, extrude(casing, 0.95, 0.025, 72), enamel);
  const teeth = disc(2.93);
  teeth.holes.push(new Path(toothPoints(RING, true).reverse()));
  add(ring, extrude(teeth, 0.75, 0.015, 72), steel);

  await pause();
  // Sun gear on the input shaft
  const sun = part();
  add(sun, extrude(new Shape(toothPoints(SUN)), 0.8), moving);
  add(sun, rod(0.5, 0.5), steel, 0, 0, 0.6);
  add(sun, rod(0.36, 1.5), steel, 0, 0, 1.5);
  add(sun, rod(0.06, 0.7, 6), dark, 0, 0.35, 1.75);

  await pause();
  // Planet gears on bronze bushes
  const planets = part();
  const planetShape = new Shape(toothPoints(PLANET));
  planetShape.holes.push(hole(0, 0, 0.36), ...around(6, 0.58).map(([x, y]) => hole(x, y, 0.1)));
  const planetGeo = extrude(planetShape, 0.7);
  const bush = disc(0.37);
  bush.holes.push(hole(0, 0, 0.25));
  const bushGeo = extrude(bush, 0.82, 0.015);
  const planetGears = Array.from({ length: PLANETS }, () => {
    const g = new Group();
    planets.add(g);
    add(g, planetGeo, moving);
    add(g, bushGeo, bronze);
    return g;
  });

  await pause();
  // Carrier: plate, three pins and the output shaft
  const carrier = part();
  const plate = disc(2.45);
  plate.holes.push(...around(3, 1.55, Math.PI / 3).map(([x, y]) => hole(x, y, 0.5)));
  add(carrier, extrude(plate, 0.28, 0.025, 64), steel, 0, 0, -0.62);
  for (const [x, y] of around(PLANETS, ORBIT)) {
    add(carrier, rod(0.24, 1.0), dark, x, y, -0.05);
    add(carrier, rod(0.4, 0.12), steel, x, y, -0.43);
  }
  add(carrier, rod(0.8, 0.4), steel, 0, 0, -0.9);
  add(carrier, rod(0.55, 1.7), steel, 0, 0, -1.8);

  await pause();
  // Covers: turned profiles, [radius, height along the axis]
  const cover = part();
  add(cover, lathe([[2.72, 0], [3.42, 0], [3.42, 0.22], [2.9, 0.22], [2.72, 0.4], [2.72, 0]]), enamel);
  add(cover, lathe([[0.62, 0.1], [1.15, 0.1], [1.15, 0.45], [1, 1], [0.62, 1], [0.62, 0.1]]), enamel);
  // Windowed web between hub and rim, so the gears show while the cover is on
  const web = disc(2.8);
  web.holes.push(hole(0, 0, 0.7));
  for (let i = 0; i < 4; i++) {
    const mid = (i / 4) * TAU + TAU / 8, w = new Path();
    w.absarc(0, 0, 2.58, mid - 0.67, mid + 0.67, false);
    w.absarc(0, 0, 1.3, mid + 0.56, mid - 0.56, true);
    w.closePath();
    web.holes.push(w);
  }
  add(cover, extrude(web, 0.22, 0.025, 48), enamel, 0, 0, 0.22);
  add(cover, lathe([[0.4, 0.75], [0.63, 0.75], [0.63, 1.03], [0.4, 1.03], [0.4, 0.75]]), bronze);
  const back = part();
  add(back, lathe([[0.85, -0.34], [0.85, -1], [1.4, -1], [1.55, -0.62], [2.65, -0.52], [2.85, -0.26], [3.42, -0.2], [3.42, 0], [2.6, 0], [2.6, -0.34], [0.85, -0.34]]), enamel);
  add(back, lathe([[0.58, -1.03], [0.86, -1.03], [0.86, -0.7], [0.58, -0.7], [0.58, -1.03]]), bronze);

  await pause();
  const bolts = part();
  const head = rod(0.19, 0.16, 6);
  const shank = rod(0.085, 1.5, 16);
  for (const [x, y] of boltSpots) {
    add(bolts, head, steel, x, y, 0.08);
    add(bolts, shank, dark, x, y, -0.75);
  }

  // Where each part rests along the axis, how far it travels, and how late it starts (0–1)
  const travel = [
    { g: bolts, rest: 0.68, out: 8, from: 0 },
    { g: cover, rest: 0.48, out: 5.6, from: 0.08 },
    { g: sun, rest: 0, out: 3.3, from: 0.2 },
    { g: planets, rest: 0, out: 1.35, from: 0.32 },
    { g: ring, rest: 0, out: -0.6, from: 0.3 },
    { g: carrier, rest: 0, out: -2.6, from: 0.3 },
    { g: back, rest: -0.48, out: -5.2, from: 0.12 },
  ];

  /** Solve every gear angle from the sun's angle, with the teeth in mesh. */
  function drive(sunAngle: number) {
    const carrierAngle = (SUN * sunAngle) / (SUN + RING);
    sun.rotation.z = sunAngle;
    carrier.rotation.z = carrierAngle;
    planetGears.forEach((g, i) => {
      const at = carrierAngle + (i / PLANETS) * TAU;
      g.position.set(Math.cos(at) * ORBIT, Math.sin(at) * ORBIT, 0);
      g.rotation.z = at + Math.PI - Math.PI / PLANET + ((at - sunAngle) * SUN) / PLANET;
    });
  }

  const camera = new PerspectiveCamera(24, 1, 1, 120);
  const labels = [...root.querySelectorAll<HTMLElement>('[data-part]')];
  // part, radius, offset along the axis
  const anchors: Record<string, [Group, number, number]> = {
    cover: [cover, 3.42, 0.1], sun: [sun, 0.9, 0], planets: [planets, 2.7, 0], carrier: [carrier, 2.45, -0.62], back: [back, 3.42, -0.1],
  };

  let width = 0, height = 0, portrait = false;
  let intro = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0;
  let yaw = 0, pitch = 0, queued = false, introStart = 0;
  const v = new Vector3();
  const { clamp, lerp, smoothstep } = MathUtils;
  const ease = (x: number) => MathUtils.smootherstep(x, 0, 1);

  function frame(now: number) {
    queued = false;
    if (intro < 1) {
      introStart ||= now;
      intro = Math.min(1, (now - introStart) / 1400);
      request();
    }
    const rect = root.getBoundingClientRect();
    const scroll = clamp(-rect.top / Math.max(1, rect.height - height), 0, 1);
    const opening = clamp(scroll / 0.72, 0, 1); // the last stretch holds the open machine still
    const shift = ease(clamp(opening / 0.8, 0, 1));
    const amount = lerp(0.3 * ease(intro), 1, opening);

    for (const p of travel) {
      const late = p.from * 0.5;
      p.g.position.z = p.rest + p.out * ease(clamp((amount - late) / (1 - late), 0, 1));
    }
    drive(0.5 * ease(intro) + scroll * 9 + yaw * 2);

    // Closed, it faces the reader. Open, its axis lies along the long side of the screen.
    if (portrait) machine.rotation.set(lerp(-0.35, -1.02, shift) + pitch, lerp(-0.6, -0.32, shift) + yaw, 0);
    else machine.rotation.set(lerp(0.3, 0.2, shift) + pitch, lerp(-0.72, -1.08, shift) + yaw, 0);

    const aspect = width / height;
    const closed = portrait ? Math.max(30, 17.5 / aspect) : Math.max(25, 36 / aspect);
    const open = portrait ? Math.max(44, 23 / aspect) : Math.max(27, 52 / aspect);
    camera.position.z = lerp(closed, open, shift);
    const offX = portrait ? lerp(0, 0.1, shift) : lerp(-0.23, 0, shift);
    const offY = portrait ? lerp(-0.27, 0, shift) : lerp(0, -0.04, shift);
    camera.setViewOffset(width, height, offX * width, offY * height, width, height);
    machine.updateMatrixWorld(true);
    renderer.render(scene, camera);

    const copy = 1 - smoothstep(scroll, 0.06, 0.24);
    const shown = smoothstep(scroll, 0.6, 0.74);
    root.style.setProperty('--copy', String(copy));
    root.style.setProperty('--copy-vis', copy > 0.01 ? 'visible' : 'hidden');
    root.style.setProperty('--labels', String(shown));
    root.style.setProperty('--labels-vis', shown > 0.01 ? 'visible' : 'hidden');
    if (shown > 0.01)
      for (const el of labels) {
        const [g, r, z] = anchors[el.dataset.part!]!;
        v.set(0, 0, g.position.z + z).applyMatrix4(machine.matrixWorld);
        // Top edge of the part in landscape, right edge in portrait
        if (portrait) v.x += r * 0.95;
        else v.y += r * 0.98;
        v.project(camera);
        // Keep long labels on a narrow screen
        const room = portrait ? width - (el.firstElementChild as HTMLElement).offsetWidth - 34 : Infinity;
        el.style.transform = `translate(${Math.min(((v.x + 1) / 2) * width, room)}px, ${((1 - v.y) / 2) * height}px)`;
      }
  }
  function request() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(frame);
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    portrait = width < height;
    camera.aspect = width / height;
    renderer.setPixelRatio(Math.min(devicePixelRatio, portrait ? 1.5 : 2));
    renderer.setSize(width, height, false);
    request();
  }

  let grab: { x: number; y: number; yaw: number; pitch: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => {
    grab = { x: e.clientX, y: e.clientY, yaw, pitch };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!grab) return;
    yaw = clamp(grab.yaw + (e.clientX - grab.x) * 0.005, -0.9, 0.9);
    if (e.pointerType === 'mouse') pitch = clamp(grab.pitch + (e.clientY - grab.y) * 0.004, -0.5, 0.5);
    request();
  });
  for (const end of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(end, () => (grab = null));

  drive(0);
  await renderer.compileAsync(scene, camera); // prepare shaders without blocking the page
  root.classList.add('live');
  new ResizeObserver(resize).observe(canvas);
  addEventListener('scroll', request, { passive: true });
  resize();
}
