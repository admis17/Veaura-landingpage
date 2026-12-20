import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { animate, inView, stagger } from "motion";

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = document.getElementById("scene");

// ============================================================
// 1. THREE.JS SCENE — shader particles, rings, dust, bloom
// ============================================================
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.setClearColor(0x07080c, 1);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07080c);
scene.fog = new THREE.FogExp2(0x07080c, 0.035);

const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
camera.position.set(0, 0, 14);

// Post-processing: bloom gives the whole cloud a light halo
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.7, 0.55, 0.05);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// --- Shape targets for the voice cloud ---
const COUNT = 5200;
const rand = (a, b) => a + Math.random() * (b - a);
function build(fn) {
  const out = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const t = i / (COUNT - 1);
    const [x, y, z] = fn(i, t);
    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
  }
  return out;
}
const shapes = [
  // 0 hero: a sound wave
  build((i, t) => [
    (t - 0.5) * 22,
    Math.sin(t * 18) * 1.6 * Math.sin(t * Math.PI) + rand(-0.12, 0.12),
    rand(-0.6, 0.6),
  ]),
  // 1 speed: a flat line that pulses
  build((i, t) => {
    const amp = 0.15 + 2.4 * Math.exp(-Math.pow((t - 0.5) * 6, 2));
    return [(t - 0.5) * 26, Math.sin(t * 60) * amp * rand(0.2, 1), rand(-0.4, 0.4)];
  }),
  // 2 features: a three-strand helix
  build((i, t) => {
    const a = t * Math.PI * 10 + ((i % 3) * 2 * Math.PI) / 3;
    const r = 4.2 + rand(-0.15, 0.15);
    return [Math.cos(a) * r, (t - 0.5) * 14, Math.sin(a) * r];
  }),
  // 3 steps: three lanes
  build((i, t) => {
    const lane = i % 3;
    const bump = Math.sin(t * 30 + lane) * 0.9 * (t > 0.2 && t < 0.8 ? 1 : 0.2);
    return [(lane - 1) * 6 + rand(-0.12, 0.12), (t - 0.5) * 12 + rand(-0.1, 0.1), bump];
  }),
  // 4 pricing: an orbit ring
  build((i, t) => {
    const a = t * Math.PI * 2;
    const r = 6 + Math.sin(a * 5) * 0.6;
    return [Math.cos(a) * r + rand(-0.1, 0.1), Math.sin(a) * r + rand(-0.1, 0.1), rand(-0.8, 0.8)];
  }),
];

const geometry = new THREE.BufferGeometry();
const positions = new Float32Array(shapes[0]);
geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
const seeds = new Float32Array(COUNT);
const colors = new Float32Array(COUNT * 3);
const cA = new THREE.Color("#7fd7c4");
const cB = new THREE.Color("#ff8a4c");
const cC = new THREE.Color("#b8a6ff");
for (let i = 0; i < COUNT; i++) {
  seeds[i] = Math.random();
  const t = i / COUNT;
  const c = t < 0.5 ? cA.clone().lerp(cB, t * 2) : cB.clone().lerp(cC, (t - 0.5) * 2);
  colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
}
geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

// Custom shader: noise displacement that swells with `uEnergy`, soft round sprites
const cloudMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uEnergy: { value: 0.2 },
    uPixel: { value: renderer.getPixelRatio() },
  },
  vertexShader: /* glsl */ `
    uniform float uTime;
    uniform float uEnergy;
    uniform float uPixel;
    attribute float aSeed;
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      vec3 p = position;
      float k = 0.05 + uEnergy * 0.35;
      p += vec3(
        sin(p.y * 0.9 + uTime * 1.3 + aSeed * 6.28),
        cos(p.x * 0.7 - uTime * 1.1 + aSeed * 3.1),
        sin(p.z * 1.3 + uTime * 0.9 + aSeed * 2.0)
      ) * k;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float twinkle = 0.6 + 0.4 * sin(uTime * 2.2 + aSeed * 40.0);
      gl_PointSize = (0.9 + 1.4 * fract(aSeed * 7.3)) * uPixel * (14.0 / -mv.z) * (0.9 + uEnergy * 0.6);
      vColor = color;
      vAlpha = twinkle;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uEnergy;
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      float a = smoothstep(0.5, 0.0, d);
      gl_FragColor = vec4(vColor * (1.0 + uEnergy * 1.4), a * vAlpha * 0.85);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexColors: true,
});
const cloud = new THREE.Points(geometry, cloudMat);
scene.add(cloud);

// Glow halo behind the cloud (additive sprite)
const glowCanvas = document.createElement("canvas");
glowCanvas.width = glowCanvas.height = 256;
const gctx = glowCanvas.getContext("2d");
const grad = gctx.createRadialGradient(128, 128, 0, 128, 128, 128);
grad.addColorStop(0, "rgba(255,138,76,0.35)");
grad.addColorStop(0.5, "rgba(255,138,76,0.08)");
grad.addColorStop(1, "rgba(255,138,76,0)");
gctx.fillStyle = grad;
gctx.fillRect(0, 0, 256, 256);
const glow = new THREE.Sprite(new THREE.SpriteMaterial({
  map: new THREE.CanvasTexture(glowCanvas), transparent: true,
  depthWrite: false, blending: THREE.AdditiveBlending,
}));
scene.add(glow);

// Orbit rings that spin with the page
const rings = [3.6, 5.4, 7.2].map((r, i) => {
  const mesh = new THREE.Mesh(
    new THREE.TorusGeometry(r, 0.006, 8, 240),
    new THREE.MeshBasicMaterial({
      color: i === 1 ? 0xff8a4c : 0x7fd7c4, transparent: true,
      opacity: 0.22 - i * 0.05, blending: THREE.AdditiveBlending, depthWrite: false,
    })
  );
  mesh.rotation.x = Math.PI / 2.4 + i * 0.35;
  mesh.rotation.y = i * 0.6;
  scene.add(mesh);
  return mesh;
});

// Dust field for depth
const dustN = 1400;
const dustPos = new Float32Array(dustN * 3);
for (let i = 0; i < dustN; i++) {
  dustPos[i * 3] = rand(-18, 18);
  dustPos[i * 3 + 1] = rand(-11, 11);
  dustPos[i * 3 + 2] = rand(-10, 4);
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
  color: 0xffffff, size: 0.035, transparent: true, opacity: 0.35,
  depthWrite: false, blending: THREE.AdditiveBlending,
}));
scene.add(dust);

// Camera keyframes per scene (0..4)
const camKeys = [
  { z: 14, x: 0, y: 0, rot: 0 },
  { z: 16, x: 0, y: 0.6, rot: 0.2 },
  { z: 13, x: 1.5, y: -0.6, rot: 1.2 },
  { z: 15, x: -1.2, y: 0.4, rot: 0.6 },
  { z: 12, x: 0, y: 0, rot: 2.2 },
];

// Shared state, tweened by GSAP and read by the render loop
const S = {
  scene: 0,       // target shape / camera scene
  cur: 0,         // eased scene
  energy: 0.2,    // how lively the cloud is
  energyTarget: 0.2,
  ringSpin: 0,
  mx: 0, my: 0,
};

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  bloom.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();

addEventListener("pointermove", (e) => {
  S.mx = (e.clientX / innerWidth - 0.5) * 2;
  S.my = (e.clientY / innerHeight - 0.5) * 2;
}, { passive: true });

// Morph the cloud CPU-side between the current and next shape
function morph(f, a, b) {
  const pa = shapes[a], pb = shapes[b];
  const e = f * f * (3 - 2 * f);
  const p = geometry.attributes.position.array;
  for (let i = 0; i < p.length; i++) p[i] = pa[i] + (pb[i] - pa[i]) * e;
  geometry.attributes.position.needsUpdate = true;
}

const clock = new THREE.Clock();
function tick() {
  const t = clock.getElapsedTime();
  const ease = reduce ? 1 : 0.06;
  S.cur += (S.scene - S.cur) * ease;
  S.energy += (S.energyTarget - S.energy) * (reduce ? 1 : 0.08);

  const a = Math.min(shapes.length - 1, Math.floor(S.cur));
  const b = Math.min(shapes.length - 1, a + 1);
  morph(S.cur - a, a, b);

  cloudMat.uniforms.uTime.value = t;
  cloudMat.uniforms.uEnergy.value = S.energy;
  bloom.strength = 0.3 + S.energy * 0.35;
  glow.scale.setScalar(4.5 + S.energy * 2.2 + Math.sin(t * 2) * 0.2);
  glow.material.opacity = 0.35 + S.energy * 0.2;

  const k = camKeys[Math.min(camKeys.length - 1, a)];
  const kn = camKeys[Math.min(camKeys.length - 1, b)];
  const cf = S.cur - a;
  const tz = k.z + (kn.z - k.z) * cf;
  const tx = k.x + (kn.x - k.x) * cf;
  const ty = k.y + (kn.y - k.y) * cf;
  camera.position.z += (tz - camera.position.z) * 0.08;
  camera.position.x += (tx + S.mx * 0.6 - camera.position.x) * 0.05;
  camera.position.y += (ty - S.my * 0.4 - camera.position.y) * 0.05;
  camera.lookAt(0, 0, 0);

  cloud.rotation.y = (k.rot + (kn.rot - k.rot) * cf) + t * 0.05;
  rings.forEach((r, i) => {
    r.rotation.z = S.ringSpin * (i % 2 ? -1 : 1) + t * 0.03 * (i + 1);
  });
  dust.rotation.y = t * 0.012 + S.mx * 0.05;
  dust.rotation.x = S.my * 0.03;

  composer.render();
  if (!reduce) requestAnimationFrame(tick);
}

// ============================================================
// 2. GSAP — intro, scroll scenes, counters, rails, progress
// ============================================================
const sections = [...document.querySelectorAll("[data-scene]")];

// Each section that carries a scene sets the cloud's target shape
sections.forEach((sec, idx) => {
  ScrollTrigger.create({
    trigger: sec,
    start: "top 55%",
    end: "bottom 45%",
    onToggle: (self) => { if (self.isActive) S.scene = idx; },
  });
  // The cloud swells mid-section and settles back: an energy pulse per section
  gsap.timeline({
    scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: 1 },
  })
    .to(S, { energyTarget: 0.85, ease: "sine.inOut", duration: 0.5 })
    .to(S, { energyTarget: 0.2, ease: "sine.inOut", duration: 0.5 });
});

// Spin the rings across the whole page
gsap.to(S, {
  ringSpin: Math.PI * 2,
  ease: "none",
  scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1 },
});

// Scroll progress bar
gsap.to("#bar", {
  scaleX: 1, ease: "none",
  scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.3 },
});

// Nav gains a backdrop once you leave the hero
ScrollTrigger.create({
  start: "top -60",
  onToggle: (self) => document.getElementById("nav").classList.toggle("scrolled", self.isActive),
});

// Split headings into words; each word rises out of a mask
function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.setAttribute("aria-label", words.join(" "));
  el.innerHTML = words.map((w) => `<span class="wd" aria-hidden="true"><span class="wi">${w}</span></span>`).join(" ");
  return el.querySelectorAll(".wi");
}

if (!reduce) {
  document.querySelectorAll(".reveal-words").forEach((h) => {
    const words = splitWords(h);
    gsap.from(words, {
      yPercent: 115, duration: 1, ease: "power4.out", stagger: 0.04,
      scrollTrigger: { trigger: h, start: "top 85%" },
    });
  });

  document.querySelectorAll("[data-reveal]").forEach((el) => {
    gsap.from(el, {
      y: 40, opacity: 0, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
  });

  // Counters count up as they enter
  document.querySelectorAll("[data-count]").forEach((el) => {
    const end = parseFloat(el.dataset.count);
    const dec = el.dataset.dec ? 1 : 0;
    const o = { v: 0 };
    gsap.to(o, {
      v: end, duration: 2, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 88%" },
      onUpdate: () => { el.textContent = o.v.toFixed(dec); },
    });
  });

  // Bars fill to their values
  document.querySelectorAll("[data-fill]").forEach((el) => {
    const v = parseFloat(el.dataset.fill);
    gsap.fromTo(el, { scaleX: 0 }, {
      scaleX: v, duration: 1.8, ease: "power3.out", transformOrigin: "left",
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
  });

  // How-it-works rail draws as you scroll the section
  gsap.fromTo("#rail-fill", { scaleX: 0 }, {
    scaleX: 1, ease: "none", transformOrigin: "left",
    scrollTrigger: { trigger: ".steps", start: "top 75%", end: "bottom 55%", scrub: true },
  });
  gsap.from("[data-step]", {
    y: 60, opacity: 0, duration: 1, stagger: 0.2, ease: "power3.out",
    scrollTrigger: { trigger: ".steps", start: "top 80%" },
  });

  // Hero intro: a staged entrance, then the cloud ignites
  const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
  intro
    .from(".nav", { yPercent: -100, opacity: 0, duration: 1 })
    .from("#top .w", { yPercent: 115, duration: 1.3, stagger: 0.12 }, "-=0.6")
    .from("#top [data-intro]", { y: 24, opacity: 0, duration: 0.9, stagger: 0.1 }, "-=0.9")
    .fromTo(S, { energyTarget: 0.05 }, { energyTarget: 0.4, duration: 2.4, ease: "sine.out" }, "<");

  // Cards and plans: motion's inView stagger, with a blur-in
  document.querySelectorAll(".cards, .plans").forEach((group) => {
    [...group.children].forEach((c) => { c.style.opacity = "0"; });
    inView(group, () => {
      animate(
        group.children,
        { opacity: [0, 1], y: [70, 0], filter: ["blur(10px)", "blur(0px)"] },
        { duration: 0.9, delay: stagger(0.12), ease: [0.2, 0.7, 0.2, 1] }
      );
    });
  });
}

// ============================================================
// 3. MOTION — micro-interactions: magnetic buttons, card tilt + spotlight
// ============================================================
if (!reduce) {
  // Magnetic: buttons and logo drift toward the pointer, then spring back
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      animate(el, { x: dx * 0.25, y: dy * 0.35 }, { duration: 0.35, ease: "easeOut" });
    });
    el.addEventListener("pointerleave", () => {
      animate(el, { x: 0, y: 0 }, { type: "spring", stiffness: 260, damping: 16 });
    });
  });

  // Cards: subtle 3D tilt plus a cursor spotlight
  document.querySelectorAll("[data-tilt], .plan").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
      animate(el, { rotateX: (0.5 - py) * 7, rotateY: (px - 0.5) * 9 }, { duration: 0.4, ease: "easeOut" });
    });
    el.addEventListener("pointerleave", () => {
      animate(el, { rotateX: 0, rotateY: 0 }, { type: "spring", stiffness: 180, damping: 14 });
    });
  });
}

// Start the render loop (reduced motion: one static frame, no loop)
tick();
