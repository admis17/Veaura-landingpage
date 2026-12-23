import { ArrowRight, Sparkles } from 'lucide-react'
import { CoinPlanPicker } from './ui/coin-plan-picker'
import './pricing.css'

// Packages from the Veauraa Media brief: monthly real estate service packages (INR).
const PLANS = [
  {
    id: 'brand-presence',
    name: 'Brand Presence',
    price: 30000,
    metal: 'bronze',
    description: 'Starting from ₹30,000 per month. Entry level: building a professional digital identity.',
    features: [
      'Instagram and Facebook management',
      '8 creatives, 4 reels and 12 stories a month',
      'Content calendar, captions and scheduling',
      'Profile optimisation and monthly report',
      'One monthly review meeting',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    price: 50000,
    metal: 'silver',
    badge: 'Core package',
    description: 'Starting from ₹50,000 per month. Building visibility and creating opportunities.',
    features: [
      'Instagram, Facebook and LinkedIn management',
      '10 creatives, 8 reels and 20 stories a month',
      'Meta Ads campaigns with audience targeting',
      'Competitor and market monitoring',
      'Two strategy meetings a month',
    ],
  },
  {
    id: 'authority',
    name: 'Authority',
    price: 85000,
    metal: 'gold',
    badge: 'Advanced marketing',
    description: 'Starting from ₹85,000 per month. Strengthening brand authority and market position.',
    features: [
      'Everything in Growth, with 12 creatives and 10 reels',
      'One planned half-day professional shoot',
      'Meta and Google Ads management',
      'One project landing page',
      'Monthly competitor analysis and reporting',
    ],
  },
  {
    id: 'premium-partner',
    name: 'Premium Partner',
    price: 150000,
    metal: { rim: '#e8dcc8', face: '#2b1a20', emblem: '#f8f1e6', glow: '#c9a56d' },
    description: 'Starting from ₹1,50,000 per month. A complete outsourced growth partnership.',
    features: [
      'Everything in Authority, with 16 creatives and 12 reels',
      'Two planned half-day professional shoots',
      'Meta, Google and YouTube Ads management',
      'CRM pipeline and WhatsApp enquiry workflow',
      'Weekly review meetings and a dedicated coordinator',
    ],
  },
]

const CustomOffer = () => (
  <div className="rounded-[22px] border border-[#d4b07a]/45 bg-[#d4b07a]/10 p-3 text-center">
    <p className="text-[14.5px] font-semibold leading-tight">Your ambition deserves its own plan.</p>
    <a href="#contact" className="offer-cta mt-2.5 flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2 text-[13px] sm:gap-2 sm:px-5 sm:text-[14px] font-semibold text-[#3d0b1e]">
      <Sparkles size={15} aria-hidden />
      Request a bespoke proposal
      <ArrowRight size={15} aria-hidden className="offer-cta__arrow" />
    </a>
  </div>
)

export default function Pricing() {
  return (
    <section
      id="pricing"
      className="flex min-h-svh flex-col justify-center border-t border-ink/10 px-6 pb-4 pt-20 lg:px-10"
    >
      <div className="mx-auto w-full max-w-7xl">
        <h2 className="text-center text-4xl font-medium leading-[1.05] tracking-tight text-ink sm:text-5xl">
          Choose your growth.
        </h2>
        <div className="theme-ink mt-5 rounded-[36px]">
          <CoinPlanPicker
            plans={PLANS}
            layout="horizontal"
            currency="₹"
            eyebrow="Partnership packages"
            footnote="Prices are per month and indicative. Professional shoots, landing pages and CRM setup are quoted separately. Ad spend is billed separately."
            showBilling={false}
            aside={<CustomOffer />}
          />
        </div>
      </div>
    </section>
  )
}
