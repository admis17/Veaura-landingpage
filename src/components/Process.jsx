import { TeamLanyardRail } from './ui/team-lanyard-rail'

// Steps from the Veauraa Media portfolio PDF (page 8, "How we work").
const STEPS = [
  {
    title: 'Discover & audit',
    text: 'We study your project, competitors and current presence. Honest insight, no assumptions.',
    from: '#5A0030',
    to: '#B0476F',
  },
  {
    title: 'Strategy & roadmap',
    text: 'A custom 90-day plan: platforms, content themes, ad allocation and measurable KPIs.',
    from: '#3A2A33',
    to: '#8C6A7A',
  },
  {
    title: 'Execute',
    text: 'We create, schedule, run and manage everything. You stay focused on selling.',
    from: '#7A5A2E',
    to: '#E2B13C',
  },
  {
    title: 'Track & optimise',
    text: 'Weekly updates and monthly strategy reviews. We double down on what the numbers say.',
    from: '#1C1217',
    to: '#5A0030',
  },
]

// "What you receive" from the same PDF page.
const RECEIVE = [
  { title: 'Weekly performance updates', from: '#3E4A5C', to: '#7F93B0' },
  { title: 'Monthly strategy review call', from: '#4B5B3E', to: '#8FA87A' },
  { title: 'Clear reporting on leads and spend', from: '#5C3E2A', to: '#B98A62' },
]

// Placeholder portrait until real images are added. Replace `image` with a photo or icon URL.
const placeholder = (from, to, label) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="400" height="400" fill="url(#g)"/><text x="50%" y="50%" fill="#F4EFE7" font-family="sans-serif" font-size="150" font-weight="700" text-anchor="middle" dominant-baseline="middle">${label}</text></svg>`
  )}`

const STEP_ITEMS = STEPS.map((step, index) => ({
  id: `step-${index + 1}`,
  name: step.title,
  role: '',
  image: placeholder(step.from, step.to, String(index + 1).padStart(2, '0')),
  bio: step.text,
  tone: index + 1,
}))

const RECEIVE_ITEMS = RECEIVE.map((item, index) => ({
  id: `receive-${index + 1}`,
  name: item.title,
  role: '',
  image: placeholder(item.from, item.to, String(STEPS.length + index + 1).padStart(2, '0')),
  bio: item.title,
  tone: ((STEPS.length + index) % 5) + 1,
}))

export default function Process() {
  return (
    <section id="process" className="flex min-h-svh scroll-mt-28 flex-col justify-center border-t border-ink/10">
      <TeamLanyardRail
        items={[...STEP_ITEMS, ...RECEIVE_ITEMS]}
        eyebrow="Zero to hero"
        heading="From zero to hero, in four steps."
        caption="Click a badge to flip it."
        autoplay
      />
    </section>
  )
}
