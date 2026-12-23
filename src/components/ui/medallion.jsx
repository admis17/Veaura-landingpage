import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'

/* The numbered circle on a badge. Three.js loads when it nears the screen;
   the plain number stays if WebGL is unavailable. */
export default function Medallion({ number, color }) {
  const canvas = useRef(null)
  const still = useReducedMotion()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const el = canvas.current
    let scene = null
    let visible = false
    let gone = false
    let loading = false
    const watch = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        scene?.setVisible(visible)
        if (!visible || loading) return
        loading = true
        import('./medallion-3d').then(({ mountMedallion }) => {
          if (gone) return
          try {
            scene = mountMedallion(el, { number, color }, { still: !!still })
            scene.setVisible(visible)
            setReady(true)
          } catch (error) {
            console.warn('3D medallion unavailable', error)
          }
        })
      },
      { rootMargin: '120px' },
    )
    watch.observe(el)
    return () => {
      gone = true
      watch.disconnect()
      scene?.dispose()
    }
  }, [number, color, still])

  return (
    <span className="absolute inset-0 block rounded-full" style={ready ? undefined : { background: color }}>
      {!ready && (
        <span className="absolute inset-0 flex items-center justify-center text-[1.6em] font-bold text-[#f8f1e6]">
          {String(number).padStart(2, '0')}
        </span>
      )}
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
    </span>
  )
}
