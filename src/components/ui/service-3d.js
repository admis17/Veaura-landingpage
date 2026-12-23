import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/* Eight small 3D scenes, one per service. A single WebGL renderer draws them all and copies each
   frame into that card's own 2D canvas, so eight cards never mean eight WebGL contexts. */

const clamp = (v) => Math.min(1, Math.max(0, v))
// 0 before a, 1 after b, smooth in between
const seg = (p, a, b) => { const k = clamp((p - a) / (b - a)); return k * k * (3 - 2 * k) }
// overshooting pop
const pop = (p, a, b) => { const k = clamp((p - a) / (b - a)); return k === 0 ? 0 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 }

// Real-world motion: `s` is seconds since the event began
// a spring that overshoots its target and rings down to 1
const spring = (s, damp = 5, freq = 13) => (s <= 0 ? 0 : 1 - Math.exp(-damp * s) * Math.cos(freq * s))
// height (1 to 0) of something dropped under gravity that bounces before it rests
function drop(s, fall = 0.45) {
  if (s <= 0) return 1
  if (s < fall) return 1 - (s / fall) ** 2
  for (let u = s - fall, amp = 0.22; amp > 0.003; amp *= 0.3) {
    const air = 2 * fall * Math.sqrt(amp)
    if (u < air) return 4 * amp * (u / air) * (1 - u / air)
    u -= air
  }
  return 0
}
// a short damped wobble after an impact
const ringing = (s, damp = 6, freq = 22) => (s <= 0 ? 0 : Math.exp(-damp * s) * Math.sin(freq * s))

// Physically based materials: lacquered paint, polished metal and glass, all reflecting a studio
const mat = (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.2, ...extra })
const palette = () => ({
  wine: mat('#7a1636'),
  deep: mat('#2c0713', { roughness: 0.55, clearcoat: 0.25 }),
  gold: mat('#f0bd62', { metalness: 1, roughness: 0.22, clearcoat: 0.3 }),
  ivory: mat('#fff3df', { roughness: 0.45 }),
  blush: mat('#dd9a94'),
  red: mat('#ff5a4f', { emissive: '#b0201a', emissiveIntensity: 0.9 }),
})

// A texture painted on a 2D canvas, for screens and labels
function painted(w, h, draw, extra = {}) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, ...extra })
}
// a little property photo: sky, sun and a building
const photo = (hue) => (x, w, h) => {
  const sky = x.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, `hsl(${hue} 65% 62%)`)
  sky.addColorStop(1, `hsl(${hue + 30} 80% 84%)`)
  x.fillStyle = sky
  x.fillRect(0, 0, w, h)
  x.fillStyle = '#fff4d8'
  x.beginPath(); x.arc(w * 0.78, h * 0.28, h * 0.13, 0, 7); x.fill()
  x.fillStyle = '#5a2030'
  x.fillRect(w * 0.14, h * 0.34, w * 0.24, h * 0.66)
  x.fillRect(w * 0.42, h * 0.56, w * 0.34, h * 0.44)
  x.fillStyle = '#ffd99a'
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) x.fillRect(w * (0.17 + j * 0.11), h * (0.42 + i * 0.13), w * 0.055, h * 0.06)
}
const picture = (parent, w, h, material, x, y, z) => add(parent, new THREE.PlaneGeometry(w, h), material, x, y, z)

function add(parent, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}
const box = (w, h, d) => new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * 0.22)
const ball = (r) => new THREE.SphereGeometry(r, 40, 28)
const tube = (r, h, top = r) => new THREE.CylinderGeometry(top, r, h, 36)
const ring = (r, t) => new THREE.TorusGeometry(r, t, 14, 64)

function extrude(shape, depth, bevel = 0.04) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 18 })
  g.translate(0, 0, -depth / 2)
  return g
}
function slab(w, h, r, depth = 0.2) {
  const s = new THREE.Shape()
  const x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y)
  return extrude(s, depth)
}
function heart() {
  const s = new THREE.Shape()
  s.moveTo(0, -0.26)
  s.bezierCurveTo(-0.5, 0.05, -0.34, 0.42, 0, 0.18)
  s.bezierCurveTo(0.34, 0.42, 0.5, 0.05, 0, -0.26)
  return extrude(s, 0.12)
}
function star(r) {
  const s = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5
    const d = i % 2 ? r * 0.46 : r
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d)
  }
  return extrude(s, 0.12, 0.025)
}

// Each builder fills `g` and returns update(t). `rest` is the moment shown when motion is off.

// 1. Branding & strategy: the skyline rises, then the brand gem lands above it
function branding(g, m) {
  const pane = mat('#ffd9a0', { emissive: '#c98a2e', emissiveIntensity: 0.5, roughness: 0.08, metalness: 0.4 })
  const leaf = mat('#5f7d4a', { roughness: 0.8, clearcoat: 0 })
  ;[-2.85, -0.45, 1.85].forEach((x) => {
    add(g, tube(0.05, 0.3), m.deep, x, -1.68, 0.6)
    add(g, ball(0.22), leaf, x, -1.38, 0.6)
  })
  const towers = [[-2.1, 1.5, 0.85], [-1.0, 2.7, 0.95], [0.15, 1.9, 0.9], [1.2, 1.2, 0.85]].map(([x, h, w], i) => {
    const t = new THREE.Group()
    t.position.set(x, -1.8, 0)
    add(t, box(w, h, 0.9), i % 2 ? m.wine : m.ivory, 0, h / 2)
    add(t, box(w + 0.1, 0.12, 1), m.gold, 0, h + 0.06)
    for (let y = 0.35; y < h - 0.2; y += 0.42) {
      for (const dx of [-0.2, 0.2]) add(t, box(0.2, 0.25, 0.06), pane, dx, y, 0.46)
    }
    g.add(t)
    return t
  })
  add(g, box(5.6, 0.14, 1.5), m.gold, -0.4, -1.88)
  const mark = new THREE.Group()
  add(mark, new THREE.OctahedronGeometry(0.55), m.gold)
  add(mark, ring(0.85, 0.05), m.wine)
  g.add(mark)
  return (t) => {
    const s = t % 6, out = 1 - seg(s / 6, 0.9, 1)
    towers.forEach((tw, i) => {
      const h = spring(s - 0.2 - i * 0.3, 4.5, 11) * out
      const thin = 1 - (h - out) * 0.35
      tw.scale.set(thin, Math.max(0.001, h), thin)
    })
    const fall = s - 2.2
    mark.scale.setScalar(Math.max(0.001, seg(fall, 0, 0.2) * out))
    mark.position.set(2.2, 0.75 + drop(fall, 0.55) * 2 + Math.sin(t * 2) * 0.06, 0.2)
    mark.rotation.y = t * 0.9 + 6 * Math.exp(-Math.max(0, fall) * 1.2)
    mark.rotation.z = ringing(fall - 0.55) * 0.35
  }
}

// 2. Photography & video: the lens focuses, the light records, the flash fires
function production(g, m) {
  add(g, slab(3.9, 2.4, 0.3, 0.9), m.wine, 0, -0.2)
  add(g, slab(1.3, 0.6, 0.18, 0.8), m.deep, -0.5, 1.15)
  add(g, tube(0.22, 0.25), m.gold, 1.35, 1.1)
  const lens = new THREE.Group()
  lens.position.set(0, -0.2, 0.55)
  const barrel = (r, len, mt, z) => { add(lens, tube(r, len), mt, 0, 0, z).rotation.x = Math.PI / 2 }
  barrel(1.0, 0.4, m.deep, 0.1)
  barrel(0.78, 0.4, m.ivory, 0.35)
  barrel(0.62, 0.42, m.deep, 0.45)
  add(lens, ring(1.0, 0.07), m.gold, 0, 0, 0.32)
  const knurl = box(0.06, 0.13, 0.34)
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2
    add(lens, knurl, m.deep, Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0.08).rotation.z = a - Math.PI / 2
  }
  add(g, box(0.45, 0.28, 0.1), m.deep, -1.35, -0.1 + 0.95, 0.47)
  for (const x of [-1.6, 1.6]) add(g, box(0.45, 1.5, 0.12), m.deep, x, -0.55, 0.45)
  const glass = add(lens, ball(0.42), mat('#27406b', { metalness: 0.85, roughness: 0.03, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.8 }), 0, 0, 0.55)
  glass.scale.z = 0.45
  const focus = add(lens, ring(0.52, 0.045), m.gold, 0, 0, 0.72)
  g.add(lens)
  const rec = add(g, ball(0.13), m.red, -1.55, 0.6, 0.55)
  const flashMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })
  const flash = add(g, ball(0.55), flashMat, 1.5, 0.65, 0.8)
  const burst = new THREE.PointLight('#fff4e0', 0, 12)
  burst.position.set(1.5, 0.65, 2)
  g.add(burst)
  return (t) => {
    const s = t % 4, shot = s - 2.2
    // focus overshoots and settles, the way an autofocus motor does
    const lock = spring(s - 0.3, 3.2, 9) - seg(s, 3.4, 4)
    focus.scale.setScalar(1.45 - 0.55 * lock)
    lens.rotation.z = lock * 1.6
    lens.position.z = 0.55 + lock * 0.22 - ringing(shot, 9, 30) * 0.12
    g.position.y = -ringing(shot, 8, 26) * 0.09
    g.position.z = -Math.max(0, ringing(shot, 7, 18)) * 0.3
    rec.visible = (t * 1.2) % 1 < 0.6
    const f = shot > 0 ? Math.exp(-shot * 11) : 0
    flashMat.opacity = f
    flash.scale.setScalar(0.3 + f * 1.4)
    burst.intensity = f * 40
  }
}

// 3. Social media: the feed scrolls on a phone while hearts rise
function social(g, m) {
  add(g, slab(2.1, 3.9, 0.35, 0.22), m.deep, 0, 0)
  add(g, slab(1.82, 3.55, 0.22, 0.05), m.ivory, 0, 0, 0.15)
  add(g, slab(0.62, 0.17, 0.085, 0.04), m.deep, 0, 1.62, 0.3)
  add(g, box(0.07, 0.6, 0.12), m.gold, 1.08, 0.7)
  const posts = [0, 1, 2, 3].map((i) => {
    const post = new THREE.Group()
    add(post, ball(0.13), m.gold, -0.6, 0.47, 0)
    add(post, box(0.8, 0.1, 0.04), m.wine, 0.02, 0.47, 0)
    picture(post, 1.45, 0.66, painted(290, 132, photo([205, 18, 265, 340][i])), 0, 0, 0.03)
    g.add(post)
    return post
  })
  const shape = heart()
  const hearts = [[-2.3, 0, 1], [2.2, 0.35, 0.85], [-1.7, 0.6, 0.65], [1.75, 0.8, 1.1]].map(([x, offset, size], i) => ({
    mesh: add(g, shape, i % 2 ? m.gold : m.wine, x, 0, 0.3), x, offset, size,
  }))
  return (t) => {
    // each flick starts fast and glides to a stop
    const flick = Math.floor(t / 1.5), glide = 1 - Math.pow(1 - clamp((t % 1.5) / 0.85), 4)
    const scrolled = (flick + glide) * 1.15
    posts.forEach((post, i) => {
      const y = 2.6 - ((scrolled + i * 1.15) % 4.6)
      post.position.set(0, y - 0.2, 0.24)
      // shrink away at the screen's edges
      post.scale.setScalar(Math.max(0.001, 1 - seg(Math.abs(y - 0.2), 0.8, 1.35)))
    })
    hearts.forEach(({ mesh, x, offset, size }) => {
      const p = (t * 0.3 + offset) % 1
      const rise = Math.pow(p, 1.35) // buoyancy: slow off the mark, then quicker
      mesh.position.set(x + Math.sin(p * 9 + offset * 7) * 0.24 * p, -1.7 + rise * 3.7, 0.3 + Math.cos(p * 6 + offset * 4) * 0.3)
      const beat = 1 + Math.max(0, Math.sin(t * 7 + offset * 9)) ** 6 * 0.14
      mesh.scale.setScalar(Math.max(0.001, size * 1.5 * spring(p * 3.3, 4, 12) * (1 - seg(p, 0.8, 1)) * beat))
      mesh.rotation.set(0, Math.sin(t * 1.6 + offset * 6) * 0.8, -Math.cos(p * 9 + offset * 7) * 0.28)
    })
  }
}

// 4. Performance marketing: the audience swirls through a funnel and drops out as leads
function performance(g, m) {
  const glass = mat('#d2a35a', { transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false, metalness: 0.4 })
  add(g, new THREE.CylinderGeometry(2.2, 0.45, 2.3, 48, 1, true), glass, 0, 0.15)
  add(g, tube(0.45, 0.7), glass, 0, -1.35)
  ;[[2.2, 1.3], [1.35, 0.3], [0.47, -1.0], [0.47, -1.7]].forEach(([r, y]) => {
    add(g, ring(r, 0.055), m.gold, 0, y).rotation.x = Math.PI / 2
  })
  const people = Array.from({ length: 14 }, (_, i) => add(g, ball(0.17), i % 3 ? m.wine : m.blush))
  const leads = [0, 1].map(() => {
    const coin = add(g, tube(0.3, 0.08), m.gold)
    add(coin, ring(0.29, 0.045), m.gold).rotation.x = Math.PI / 2
    add(coin, tube(0.15, 0.13), m.wine)
    return coin
  })
  return (t) => {
    people.forEach((b, i) => {
      const p = (t * 0.26 + i / people.length) % 1
      const fallIn = clamp(p / 0.16) // drops in from above
      const q = clamp((p - 0.16) / 0.84) // then spirals down the wall
      const y = fallIn < 1 ? 2.45 - fallIn * fallIn * 1.15 : 1.3 - Math.pow(q, 1.8) * 3.1
      const r = y > -1.0 ? Math.min(2.04, Math.max(0.24, 0.36 + ((y + 1) / 2.3) * 1.68)) : 0.24
      // angular momentum: the tighter the circle, the faster it goes round
      const a = i * 2.4 + 7 * q + 9 * q * q * q
      b.position.set(Math.cos(a) * r, y + (fallIn < 1 ? 0 : Math.abs(ringing(q * 2, 6, 14)) * 0.3), Math.sin(a) * r)
      b.scale.setScalar(Math.max(0.001, seg(p, 0, 0.05) * (1 - seg(p, 0.94, 1))))
    })
    leads.forEach((c, i) => {
      const s = (t * 0.62 + i / 2) % 1
      const side = i ? 1 : -1, air = drop(s * 1.6 - 0.02, 0.4)
      c.position.set(side * (0.1 + 1.7 * (1 - Math.pow(1 - s, 2))), -1.73 + air * 0.9, 0.45)
      c.rotation.set((1 - seg(s, 0.2, 0.75)) * s * 14, 0, side * s * 3)
      c.scale.setScalar(Math.max(0.001, seg(s, 0, 0.08) * (1 - seg(s, 0.85, 1))))
    })
  }
}

// 5. Websites: the page assembles piece by piece, then the button is clicked
function website(g, m) {
  add(g, slab(5.4, 3.5, 0.25, 0.18), m.ivory, 0, 0, -0.2)
  add(g, slab(5.4, 0.55, 0.2, 0.1), m.wine, 0, 1.5, 0)
  ;[-2.35, -2.05, -1.75].forEach((x) => add(g, ball(0.09), m.gold, x, 1.5, 0.15))
  const part = (geo, mt, x, y) => ({ mesh: add(g, geo, mt, x, y, 0.1), x, y })
  const parts = [
    part(box(2.2, 0.28, 0.14), m.wine, -1.2, 0.75),
    part(box(1.7, 0.16, 0.1), m.blush, -1.45, 0.33),
    part(slab(2.0, 1.35, 0.14, 0.2), m.gold, 1.35, 0.3),
    part(slab(1.3, 0.48, 0.23, 0.2), m.wine, -1.65, -0.25),
    ...[-1.65, 0, 1.65].map((x) => part(slab(1.4, 0.62, 0.1, 0.14), m.blush, x, -1.18)),
  ]
  picture(parts[2].mesh, 1.8, 1.17, painted(360, 234, photo(25)), 0, 0, 0.16)
  const button = parts[3].mesh
  const cursor = new THREE.Group()
  const arrow = new THREE.Shape()
  ;[[0, 0], [0, -0.85], [0.22, -0.64], [0.38, -0.99], [0.55, -0.91], [0.39, -0.58], [0.66, -0.56]].forEach(([x, y], i) => arrow[i ? 'lineTo' : 'moveTo'](x, y))
  add(cursor, extrude(arrow, 0.14, 0.03), m.deep)
  g.add(cursor)
  const rippleMat = new THREE.MeshBasicMaterial({ color: '#b98d4f', transparent: true, opacity: 0 })
  const ripple = add(g, ring(0.5, 0.035), rippleMat, -1.65, -0.25, 0.45)
  return (t) => {
    const s = t % 5.5, out = 1 - seg(s / 5.5, 0.92, 1)
    parts.forEach(({ mesh, x, y }, i) => {
      const u = s - 0.15 - i * 0.22
      const k = spring(u, 5.5, 11)
      mesh.position.set(x, y - (1 - k) * 0.7, 0.1 + (1 - k) * 1.8)
      mesh.rotation.x = (1 - k) * -0.9
      mesh.scale.setScalar(Math.max(0.001, seg(u, 0, 0.18) * out))
    })
    const click = s - 3.9
    const press = seg(click, 0, 0.08) * (1 - seg(click, 0.08, 0.16))
    button.scale.multiplyScalar(1 - press * 0.14 + ringing(click - 0.16, 7, 24) * 0.14)
    const go = seg(s, 2.6, 3.8) - seg(s, 4.6, 5.4)
    // a hand never moves in a straight line
    cursor.position.set(2.4 - 3.9 * go, -1.5 + 1.25 * go + Math.sin(go * Math.PI) * 0.55, 0.75 - press * 0.3)
    cursor.scale.setScalar(1 - press * 0.12)
    const wave = clamp((click - 0.08) / 0.6)
    ripple.scale.setScalar(0.3 + wave * 1.8)
    rippleMat.opacity = wave > 0 && wave < 1 ? 1 - wave : 0
  }
}

// 6. CRM & WhatsApp: enquiry, typing, automatic reply, saved
function automation(g, m) {
  const bubble = (mt, lineMat, x, y, w, flip) => {
    const b = new THREE.Group()
    add(b, slab(w, 0.95, 0.42, 0.3), mt)
    add(b, new THREE.ConeGeometry(0.22, 0.45, 3), mt, flip * (w / 2 - 0.35), -0.55).rotation.z = Math.PI - flip * 0.5
    add(b, box(w * 0.62, 0.11, 0.06), lineMat, -0.1, 0.14, 0.22)
    add(b, box(w * 0.42, 0.11, 0.06), lineMat, -0.1 - w * 0.1, -0.16, 0.22)
    b.position.set(x, y, 0)
    g.add(b)
    return b
  }
  const ask = bubble(m.ivory, m.wine, -1.1, 1.15, 3.0, -1)
  const reply = bubble(m.wine, m.ivory, 1.0, -0.15, 3.2, 1)
  const dots = [0, 1, 2].map((i) => add(g, ball(0.16), m.gold, 1.4 + i * 0.45, -0.15))
  const done = new THREE.Group()
  add(done, tube(0.62, 0.22), m.gold).rotation.x = Math.PI / 2
  add(done, box(0.16, 0.34, 0.1), m.deep, -0.19, -0.06, 0.16).rotation.z = 0.75
  add(done, box(0.16, 0.66, 0.1), m.deep, 0.11, 0.04, 0.16).rotation.z = -0.65
  done.position.set(-0.9, -1.4, 0.3)
  g.add(done)
  const tag = picture(g, 2.3, 0.56, painted(460, 112, (x) => {
    x.fillStyle = '#5a0e25'
    x.beginPath(); x.roundRect(4, 4, 452, 104, 52); x.fill()
    x.fillStyle = '#ffe2ad'
    x.font = '700 46px Georgia, serif'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.fillText('Saved to CRM', 230, 58)
  }), 0.85, -1.4, 0.35)
  return (t) => {
    const s = t % 5, out = 1 - seg(s / 5, 0.92, 1)
    const send = (b, u, side, x, y) => {
      const k = spring(u, 7, 12)
      b.scale.setScalar(Math.max(0.001, k * out))
      b.position.set(x + side * (1 - k) * 1.3, y - (1 - k) * 0.55 + Math.sin(t * 1.7 + side) * 0.03, 0)
      b.rotation.z = side * ringing(u, 5, 10) * 0.12
    }
    send(ask, s - 0.15, -1, -1.1, 1.15)
    dots.forEach((d, i) => {
      d.visible = s > 0.9 && s < 1.9
      const hop = Math.max(0, Math.sin(t * 8 - i * 0.9))
      d.position.y = -0.15 + hop * 0.3
      d.scale.set(1 + (1 - hop) * 0.1, 1 - (1 - hop) * 0.1, 1)
    })
    send(reply, s - 1.9, 1, 1.0, -0.15)
    const land = s - 3
    done.scale.setScalar(Math.max(0.001, seg(land, 0, 0.15) * out))
    done.position.y = -1.4 + drop(land, 0.35) * 1.1
    done.rotation.y = (1 - seg(land, 0, 0.6)) * Math.PI * 2
    tag.scale.setScalar(Math.max(0.001, spring(s - 3.4, 6, 12) * out))
  }
}

// 7. Influencer, PR & reputation: a voice at the centre, a network around it, stars lighting up
function influence(g, m) {
  const person = (mt, s) => {
    const p = new THREE.Group()
    add(p, ball(0.34), mt, 0, 0.32)
    add(p, new THREE.SphereGeometry(0.55, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), mt, 0, -0.55)
    p.scale.setScalar(s)
    g.add(p)
    return p
  }
  const centre = person(m.gold, 1.35)
  centre.position.y = 0.45
  const friends = [0, 1, 2, 3, 4].map((i) => person(i % 2 ? m.blush : m.wine, 0.62))
  const links = friends.map(() => add(g, tube(0.022, 1), m.gold))
  const pulses = friends.map(() => add(g, ball(0.085), m.gold))
  const ripples = [0, 1].map(() => {
    const material = new THREE.MeshBasicMaterial({ color: '#d2a35a', transparent: true })
    const mesh = add(g, ring(1, 0.025), material, 0, 0.45)
    mesh.rotation.x = Math.PI / 2.3
    return { mesh, material }
  })
  const dim = mat('#e8d9bd')
  const shape = star(0.28)
  const stars = [0, 1, 2, 3, 4].map((i) => add(g, shape, dim, (i - 2) * 0.66, -1.65, 0.8))
  const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3()
  return (t) => {
    friends.forEach((f, i) => {
      const a = t * 0.5 + (i * Math.PI * 2) / 5
      f.position.set(Math.cos(a) * 2.8, 0.45 + Math.sin(a) * 0.55, Math.sin(a) * 1.5)
      dir.copy(f.position).sub(centre.position)
      links[i].position.copy(centre.position).addScaledVector(dir, 0.5)
      links[i].scale.y = dir.length()
      links[i].quaternion.setFromUnitVectors(up, dir.normalize())
      const sent = (t * 0.7 + i * 0.37) % 1
      pulses[i].position.copy(centre.position).lerp(f.position, seg(sent, 0, 0.8))
      pulses[i].visible = sent < 0.8
      f.position.y += Math.sin(t * 2.3 + i * 1.7) * 0.07 + ringing((sent - 0.8) / 0.7, 6, 20) * 0.2
    })
    ripples.forEach(({ mesh, material }, i) => {
      const p = (t * 0.45 + i / 2) % 1
      mesh.scale.setScalar(0.7 + p * 2.2)
      material.opacity = 1 - p
    })
    const p = (t % 4) / 4
    stars.forEach((s, i) => {
      const lit = p > 0.1 + i * 0.11 && p < 0.92
      s.material = lit ? m.gold : dim
      const since = (p - 0.1 - i * 0.11) * 4
      s.scale.setScalar(lit ? 0.75 + 0.25 * spring(since, 5, 16) + Math.max(0, ringing(since, 5, 9)) * 0.5 : 0.75)
      s.rotation.y = lit ? (1 - seg(since, 0, 0.5)) * Math.PI : 0
    })
  }
}

// 8. Growth consulting: bars build and the growth line climbs past them
function growth(g, m) {
  add(g, box(5.6, 0.12, 1.4), m.gold, 0, -1.85)
  const bars = [0.7, 1.15, 1.65, 2.3, 3.0].map((h, i) => {
    const bar = new THREE.Group()
    bar.position.set(-2.1 + i * 1.05, -1.8, -0.1)
    add(bar, box(0.62, h, 0.62), i === 4 ? m.wine : i % 2 ? m.blush : m.ivory, 0, h / 2)
    g.add(bar)
    return bar
  })
  const curve = new THREE.CatmullRomCurve3(
    [[-2.6, -0.8, 0.6], [-1.5, -0.1, 0.6], [-0.5, -0.3, 0.6], [0.6, 0.9, 0.6], [1.5, 0.7, 0.6], [2.6, 1.9, 0.6]].map((p) => new THREE.Vector3(...p)),
  )
  const line = new THREE.TubeGeometry(curve, 120, 0.085, 12)
  add(g, line, m.gold)
  const total = line.index.count
  const tip = add(g, new THREE.ConeGeometry(0.27, 0.55, 24), m.gold)
  const up = new THREE.Vector3(0, 1, 0)
  return (t) => {
    const s = t % 5, p = s / 5, out = 1 - seg(p, 0.92, 1)
    bars.forEach((b, i) => {
      const h = spring(s - 0.1 - i * 0.2, 4.5, 12) * out
      const thin = 1 - (h - out) * 0.3
      b.scale.set(thin, Math.max(0.001, h), thin)
    })
    const k = seg(p, 0.3, 0.7)
    line.setDrawRange(0, Math.floor((total * k) / 72) * 72)
    tip.visible = k > 0.02 && p < 0.94
    tip.position.copy(curve.getPointAt(k))
    tip.quaternion.setFromUnitVectors(up, curve.getTangentAt(k))
    tip.scale.setScalar(1 + Math.max(0, ringing(s - 3.5, 4, 14)) * 0.6)
    if (p >= 0.94) line.setDrawRange(0, 0)
  }
}

const BUILDERS = [branding, production, social, performance, website, automation, influence, growth]
const REST = [4.8, 1.6, 1.2, 1.2, 4.6, 4.2, 3.2, 4]

let renderer = null
let studio = null // environment map shared by every scene
const views = new Set()
let frame = 0

function draw(view, time) {
  const w = Math.round(view.canvas.clientWidth * view.ratio)
  const h = Math.round(view.canvas.clientHeight * view.ratio)
  if (!w || !h) return
  if (view.canvas.width !== w || view.canvas.height !== h) {
    view.canvas.width = w
    view.canvas.height = h
  }
  const size = renderer.getSize(new THREE.Vector2())
  if (size.x < w || size.y < h) renderer.setSize(Math.max(size.x, w), Math.max(size.y, h), false)
  renderer.setViewport(0, 0, w, h)
  renderer.setScissor(0, 0, w, h)
  renderer.setScissorTest(true)
  view.camera.aspect = w / h
  view.camera.updateProjectionMatrix()

  view.update(view.still ? view.rest : time)
  // gentle sway, and a turn toward the pointer
  view.lean.x += (view.aim.x - view.lean.x) * 0.08
  view.lean.y += (view.aim.y - view.lean.y) * 0.08
  view.group.rotation.y = (view.still ? 0 : Math.sin(time * 0.6) * view.sway) + view.lean.x * 0.55
  view.group.rotation.x = view.lean.y * 0.25

  renderer.render(view.scene, view.camera)
  view.ctx.clearRect(0, 0, w, h)
  view.ctx.drawImage(renderer.domElement, 0, renderer.domElement.height - h, w, h, 0, 0, w, h)
}

function tick(now) {
  frame = 0
  let live = false
  views.forEach((view) => {
    if (!view.visible || (view.still && view.drawn)) return
    draw(view, now / 1000)
    view.drawn = true
    live ||= !view.still
  })
  if (live) frame = requestAnimationFrame(tick)
}
const wake = () => { if (!frame) frame = requestAnimationFrame(tick) }

export function mount(canvas, index, options) {
  return mountScene(canvas, { build: (group) => BUILDERS[index](group, palette()), rest: REST[index] }, options)
}

export function mountScene(canvas, { build, rest, fov = 28, eye = [0, 1.5, 9.6], look = [0, -0.05, 0], floor: grounded = true, sway = 0.22, supersample = 1 }, { still = false } = {}) {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.toneMapping = THREE.NeutralToneMapping
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    const pmrem = new THREE.PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    studio = pmrem.fromScene(room, 0.04)
    room.dispose()
    pmrem.dispose()
  }

  const scene = new THREE.Scene()
  scene.environment = studio.texture
  scene.environmentIntensity = 0.75
  scene.add(new THREE.HemisphereLight('#fff6e8', '#8a4a3a', 0.6))
  const sun = new THREE.DirectionalLight('#ffe9c4', 2.2)
  sun.position.set(1.6, 7.5, 2.6)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.radius = 7
  sun.shadow.bias = -0.001
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 })
  // an invisible floor that only catches the shadow
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), new THREE.ShadowMaterial({ opacity: 0.16 }))
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -2.02
  floor.receiveShadow = true
  if (grounded) scene.add(floor)
  scene.add(sun)
  const group = new THREE.Group()
  scene.add(group)

  const camera = new THREE.PerspectiveCamera(fov, 2, 0.1, 50)
  camera.position.set(...eye)
  camera.lookAt(...look)

  const update = build(group)
  group.traverse((o) => {
    if (o.isMesh && !o.material.transparent) o.castShadow = o.receiveShadow = true
  })
  const view = {
    canvas, ctx: canvas.getContext('2d'), scene, camera, group, still,
    update, rest, sway,
    ratio: Math.min(window.devicePixelRatio || 1, 2) * supersample,
    aim: { x: 0, y: 0 }, lean: { x: 0, y: 0 }, visible: false, drawn: false,
  }
  views.add(view)

  return {
    setVisible(v) { view.visible = v; view.drawn = false; if (v) wake() },
    pointer(x, y) { view.aim.x = x; view.aim.y = y; if (!view.still) wake() },
    dispose() {
      views.delete(view)
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.alphaMap?.dispose(); o.material?.bumpMap?.dispose(); o.material?.dispose?.() })
      sun.shadow.map?.dispose()
      if (!views.size) {
        cancelAnimationFrame(frame)
        frame = 0
        studio.dispose()
        studio = null
        renderer.dispose()
        renderer.forceContextLoss()
        renderer = null
      }
    },
  }
}
