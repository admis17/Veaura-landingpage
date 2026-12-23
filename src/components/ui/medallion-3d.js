import * as THREE from 'three'
import { mountScene } from './service-3d'

/* A struck medallion: milled gold rim, sunburst enamel dial and raised gold numerals.
   It rocks in the light and now and then turns a full circle. */

function texture(draw, colour = false) {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  draw(c.getContext('2d'))
  const map = new THREE.CanvasTexture(c)
  if (colour) map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return map
}

// fine rays from the centre, read as a brushed "sunburst" under the enamel
const sunburst = () => texture((x) => {
  x.fillStyle = '#808080'
  x.fillRect(0, 0, 512, 512)
  x.translate(256, 256)
  for (let i = 0; i < 48; i++) {
    x.rotate(Math.PI / 24)
    x.fillStyle = i % 2 ? '#969696' : '#6a6a6a'
    x.beginPath(); x.moveTo(0, 0); x.lineTo(256, -17); x.lineTo(256, 17); x.fill()
  }
})

// white numerals on black: used as the cut-out for every layer of the raised figures
const numerals = (label) => texture((x) => {
  x.fillStyle = '#000'
  x.fillRect(0, 0, 512, 512)
  x.fillStyle = '#fff'
  x.font = '700 330px Georgia, "Times New Roman", serif'
  x.textAlign = 'center'
  x.textBaseline = 'alphabetic'
  const m = x.measureText(label)
  x.fillText(label, 256, 256 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
})

function build(group, { number, color }) {
  const coin = new THREE.Group()
  group.add(coin)
  const add = (geometry, material, z = 0, parent = coin) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.z = z
    parent.add(mesh)
    return mesh
  }
  const gold = new THREE.MeshPhysicalMaterial({ color: '#ffd28a', metalness: 1, roughness: 0.2, clearcoat: 0.4 })
  const darkGold = new THREE.MeshPhysicalMaterial({ color: '#9a6a2c', metalness: 1, roughness: 0.38 })
  // little metalness and reflection, so the enamel stays true to the badge's colour
  const enamel = new THREE.MeshPhysicalMaterial({
    color, metalness: 0.1, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.25,
    envMapIntensity: 0.35, specularIntensity: 0.4,
    bumpMap: sunburst(), bumpScale: 0.5,
  })

  add(new THREE.CylinderGeometry(1, 1, 0.16, 96), darkGold).rotation.x = Math.PI / 2
  add(new THREE.CircleGeometry(0.88, 96), enamel, 0.085)
  add(new THREE.TorusGeometry(0.91, 0.09, 32, 160), gold, 0.09)
  // the back, seen as it turns
  add(new THREE.TorusGeometry(0.6, 0.04, 12, 96), gold, -0.09)
  add(new THREE.OctahedronGeometry(0.26), gold, -0.09).scale.z = 0.35

  // raised numerals: the same cut-out stacked into a solid, polished on top
  const cut = numerals(String(number).padStart(2, '0'))
  const plate = new THREE.PlaneGeometry(1.7, 1.7)
  const side = new THREE.MeshPhysicalMaterial({ color: '#3a2008', metalness: 0.6, roughness: 0.45 })
  // ivory with its own faint light, so the figures read on every colour
  const face = new THREE.MeshPhysicalMaterial({ color: '#fff8ea', metalness: 0.15, roughness: 0.3, clearcoat: 1, emissive: '#6e6048' })
  for (const m of [side, face]) { m.alphaMap = cut; m.alphaTest = 0.5 }
  for (let i = 0; i < 14; i++) add(plate, i === 13 ? face : side, 0.1 + i * 0.011)

  // a small light circling in front, for a travelling glint
  const glint = new THREE.PointLight('#fff2d0', 2.2, 8, 2)
  group.add(glint)

  const offset = number * 0.9
  return (t) => {
    const p = ((t + offset) % 7) / 7
    // shallow rock only, so the figures stay square to the eye
    const k = Math.min(1, Math.max(0, (p - 0.78) / 0.2))
    coin.rotation.y = Math.sin((t + offset) * 1.1) * 0.2 + k * k * (3 - 2 * k) * Math.PI * 2
    coin.rotation.x = Math.cos((t + offset) * 0.8) * 0.1
    glint.position.set(Math.cos(t * 1.6 + number) * 1.5, Math.sin(t * 1.6 + number) * 1.5, 1.4)
  }
}

export function mountMedallion(canvas, options, settings) {
  return mountScene(canvas, {
    build: (group) => build(group, options),
    // the resting pose: just off square, so the numerals keep their depth
    rest: 7 - ((options.number * 0.9) % 7) + 0.3,
    fov: 20, eye: [0, 0, 6.2], look: [0, 0, 0], floor: false, sway: 0, supersample: 2.5,
  }, settings)
}
