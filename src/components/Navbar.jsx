import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react'
import './buttons.css'

const LINKS = [
  { href: '#about', label: 'About' },
  { href: '#services', label: 'Services' },
  { href: '#process', label: 'Process' },
  { href: '#results', label: 'Results' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#contact', label: 'Contact' },
]

const SCROLL_THRESHOLD = 120
const EDGE_INSET = 16

function EdgeButton({ innerRef, href, label, icon: Icon, diagonal, onClick }) {
  return (
    <a
      ref={innerRef}
      href={href}
      onClick={onClick}
      className={`vm-cta ${diagonal ? 'vm-cta-diagonal' : ''}`}
      style={{ height: 52 }}
    >
      <span className="vm-cta-label">{label}</span>
      <span aria-hidden="true" className="vm-cta-mark">
        <Icon className="vm-cta-arrow vm-cta-arrow-out" strokeWidth={2} />
        <Icon className="vm-cta-arrow vm-cta-arrow-in" strokeWidth={2} />
      </span>
    </a>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [activeSection, setActiveSection] = useState(null)
  const [mergeProgress, setMergeProgress] = useState(0)
  const [travel, setTravel] = useState({ left: 0, right: 0 })
  const leftBtnRef = useRef(null)
  const rightBtnRef = useRef(null)

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY
      setScrolled(scrollY > SCROLL_THRESHOLD)
      setMergeProgress(Math.min(1, scrollY / SCROLL_THRESHOLD))

      const viewportCenter = window.innerHeight / 2
      let current = null
      for (const link of LINKS) {
        const section = document.getElementById(link.href.slice(1))
        if (!section) continue
        const rect = section.getBoundingClientRect()
        if (rect.top <= viewportCenter && rect.bottom >= viewportCenter) {
          current = link.href.slice(1)
          break
        }
      }
      setActiveSection(current)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // The pill is always centred in the viewport, so each button's travel is just the distance from
  // its docked position to that centre; re-measured whenever a button's own size changes
  useLayoutEffect(() => {
    const measure = () => {
      const leftBtn = leftBtnRef.current
      const rightBtn = rightBtnRef.current
      if (!leftBtn || !rightBtn) return

      const vw = document.documentElement.clientWidth
      const centre = vw / 2
      const leftCentre = EDGE_INSET + leftBtn.offsetWidth / 2
      const rightCentre = vw - EDGE_INSET - rightBtn.offsetWidth / 2

      setTravel({ left: centre - leftCentre, right: centre - rightCentre })
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(leftBtnRef.current)
    observer.observe(rightBtnRef.current)
    window.addEventListener('resize', measure, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const showLinks = !scrolled || hovered
  const active = LINKS.find((link) => link.href === `#${activeSection}`)
  const showActive = !showLinks && Boolean(active)
  const navHasContent = showLinks || showActive

  // The buttons slide into the pill and fade out as the page scrolls; by the threshold they are
  // fully hidden behind it, so only the pill remains at the top of the screen
  const fade = Math.min(1, mergeProgress / 0.6)
  const buttonStyle = (offset) => ({
    transform: `translateX(${offset * mergeProgress}px)`,
    opacity: 1 - fade,
    visibility: mergeProgress >= 1 ? 'hidden' : 'visible',
  })

  const scrollToTarget = (target) => {
    if (!target) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  }

  const handleLinkClick = (event, href) => {
    event.preventDefault()
    scrollToTarget(document.querySelector(href))
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 z-50" style={{ top: 14 }}>
      <div className="pointer-events-none flex justify-center px-4">
        <nav
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="pointer-events-auto relative z-10 flex items-center overflow-hidden rounded-full bg-ink
                     shadow-lg shadow-black/25 transition-[padding,max-height] duration-300 ease-out"
          style={{
            padding: navHasContent ? '12px 20px' : '0px',
            maxHeight: navHasContent ? 52 : 0,
          }}
        >
          <div
            className={`hidden overflow-hidden transition-[grid-template-columns,opacity] duration-[900ms] ease-spring
                        motion-reduce:transition-opacity motion-reduce:duration-300 motion-reduce:ease-linear
                        nav:grid ${showLinks ? 'opacity-100' : 'opacity-0'}`}
            style={{ gridTemplateColumns: showLinks ? '1fr' : '0fr' }}
          >
            <div className="flex min-w-0 items-center gap-6 overflow-hidden whitespace-nowrap">
              {LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(event) => handleLinkClick(event, link.href)}
                  className="group relative rounded py-1 text-sm text-pearl/75
                             transition-colors hover:text-pearl
                             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon
                             focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-pearl
                               transition-transform duration-150 ease-out
                               group-hover:scale-x-100 motion-reduce:transition-none"
                  />
                </a>
              ))}
            </div>
          </div>

          <div
            className={`grid overflow-hidden transition-[grid-template-columns,opacity] duration-[900ms] ease-spring
                        motion-reduce:transition-opacity motion-reduce:duration-300 motion-reduce:ease-linear
                        ${showActive ? 'opacity-100' : 'opacity-0'}`}
            style={{ gridTemplateColumns: showActive ? '1fr' : '0fr' }}
          >
            <div className="min-w-0 overflow-hidden whitespace-nowrap">
              {active && (
                <span
                  key={active.href}
                  className="block text-sm font-semibold tracking-tight text-pearl
                             animate-[island-pop_420ms_cubic-bezier(0.34,1.56,0.64,1)_both]
                             motion-reduce:animate-none"
                >
                  {active.label}
                </span>
              )}
            </div>
          </div>
        </nav>
      </div>

      <div
        className="pointer-events-auto absolute top-0 z-0 hidden nav:block"
        style={{ left: EDGE_INSET, ...buttonStyle(travel.left) }}
      >
        <EdgeButton
          innerRef={leftBtnRef}
          href="#contact"
          label="Start a project"
          icon={ArrowRightIcon}
          onClick={(event) => handleLinkClick(event, '#contact')}
        />
      </div>

      <div
        className="pointer-events-auto absolute top-0 z-0 hidden nav:block"
        style={{ right: EDGE_INSET, ...buttonStyle(travel.right) }}
      >
        <EdgeButton
          innerRef={rightBtnRef}
          href="#results"
          label="See our work"
          icon={ArrowUpRightIcon}
          diagonal
          onClick={(event) => handleLinkClick(event, '#services')}
        />
      </div>
    </header>
  )
}
