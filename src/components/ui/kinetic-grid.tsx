import { useEffect, useRef } from 'react'

/* A dot grid that pinches toward the pointer, glows where it bends and ripples on click.
   Fills its parent and listens for pointer events on it; the parent needs `position: relative`
   and `isolation: isolate` so the canvas sits behind the content. */

const GAP = 64
const WARP_RADIUS = 270
const WARP_PULL = 0.46
const FOLLOW = 0.11
const RIPPLE = { speed: 620, life: 1.3, width: 46, push: 16 }
const BASE = [243, 232, 216] as const // cream
const GLOW = [212, 176, 122] as const // the headline gold, #d4b07a

type Ripple = { x: number; y: number; born: number }
type Node = { x: number; y: number; glow: number }

const tint = (glow: number, alpha: number) => {
  const channel = (i: number) => Math.round(BASE[i] + (GLOW[i] - BASE[i]) * Math.min(1, glow * 1.6))
  return `rgba(${channel(0)}, ${channel(1)}, ${channel(2)}, ${alpha})`
}

export default function KineticGrid() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const host = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !host || !ctx) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const target = { x: 0, y: 0, on: false }
    const centre = { x: 0, y: 0, strength: 0 }
    let ripples: Ripple[] = []
    let width = 0
    let height = 0
    let frame = 0

    const node = (bx: number, by: number, now: number): Node => {
      let x = bx
      let y = by
      let glow = 0

      const dx = centre.x - bx
      const dy = centre.y - by
      const near = Math.max(0, 1 - Math.hypot(dx, dy) / WARP_RADIUS) * centre.strength
      if (near > 0) {
        x += dx * near * near * WARP_PULL
        y += dy * near * near * WARP_PULL
        glow = near
      }

      for (const ripple of ripples) {
        const age = (now - ripple.born) / 1000
        const rx = bx - ripple.x
        const ry = by - ripple.y
        const distance = Math.hypot(rx, ry) || 1
        const offset = (distance - age * RIPPLE.speed) / RIPPLE.width
        const wave = Math.exp(-offset * offset) * Math.max(0, 1 - age / RIPPLE.life)
        x += (rx / distance) * wave * RIPPLE.push
        y += (ry / distance) * wave * RIPPLE.push
        glow = Math.max(glow, wave * 0.8)
      }

      return { x, y, glow }
    }

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height)
      // Grid is centred, with one spare cell on each side so bent edges never show a gap
      const cols = Math.ceil(width / GAP) + 3
      const rows = Math.ceil(height / GAP) + 3
      const left = (width - (cols - 1) * GAP) / 2
      const top = (height - (rows - 1) * GAP) / 2
      const nodes = Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => node(left + c * GAP, top + r * GAP, now)),
      )

      const line = (a: Node, b: Node) => {
        const glow = (a.glow + b.glow) / 2
        ctx.strokeStyle = tint(glow, Math.min(0.9, 0.065 + glow * 1.05))
        ctx.lineWidth = 1 + glow * 0.8
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          if (c + 1 < cols) line(nodes[r][c], nodes[r][c + 1])
          if (r + 1 < rows) line(nodes[r][c], nodes[r + 1][c])
        }
      }

      for (const row of nodes) {
        for (const { x, y, glow } of row) {
          ctx.fillStyle = tint(glow, 0.2 + glow * 0.8)
          ctx.shadowColor = `rgb(${GLOW.join(',')})`
          ctx.shadowBlur = glow > 0.25 ? glow * 16 : 0
          ctx.beginPath()
          ctx.arc(x, y, 1.4 + glow * 2.6, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.shadowBlur = 0
    }

    // Animates only while something is moving, then stops until the next pointer event
    const tick = (now: number) => {
      const goal = target.on ? 1 : 0
      centre.x += (target.x - centre.x) * FOLLOW
      centre.y += (target.y - centre.y) * FOLLOW
      centre.strength += (goal - centre.strength) * 0.08
      ripples = ripples.filter((ripple) => now - ripple.born < RIPPLE.life * 1000)
      draw(now)

      const settled =
        Math.abs(goal - centre.strength) < 0.005 &&
        Math.hypot(target.x - centre.x, target.y - centre.y) < 0.3 &&
        ripples.length === 0
      frame = settled ? 0 : requestAnimationFrame(tick)
    }

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const local = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }

    const move = (event: PointerEvent) => {
      const point = local(event)
      if (!target.on && centre.strength < 0.05) Object.assign(centre, point)
      Object.assign(target, point, { on: true })
      wake()
    }

    const leave = () => {
      target.on = false
      wake()
    }

    const press = (event: PointerEvent) => {
      ripples.push({ ...local(event), born: performance.now() })
      wake()
    }

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * ratio
      canvas.height = height * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      draw(performance.now())
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    if (!still) {
      host.addEventListener('pointermove', move)
      host.addEventListener('pointerleave', leave)
      host.addEventListener('pointercancel', leave)
      host.addEventListener('pointerdown', press)
    }

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
      host.removeEventListener('pointercancel', leave)
      host.removeEventListener('pointerdown', press)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />
}
