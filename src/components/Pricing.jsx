import { CoinPlanPicker } from './ui/coin-plan-picker'

// Packages from the Veauraa Media portfolio PDF (page 11). Prices are indicative starting points.
const PLANS = [
  {
    id: 'growth',
    name: 'Growth',
    price: 45000,
    metal: 'bronze',
    description: 'Starting from ₹45,000 per month.',
    features: [
      'Social media management',
      '2 shoot days per month',
      '8 edited reels',
      'Ad management (up to ₹10K spend)',
      'Weekly reporting',
    ],
  },
  {
    id: 'authority',
    name: 'Authority',
    price: 85000,
    metal: 'silver',
    badge: 'Recommended for developers',
    description: 'Starting from ₹85,000 per month.',
    features: [
      'Everything in Growth',
      'YouTube management',
      'Influencer outreach',
      'LinkedIn and newsletter',
      'Monthly strategy meeting',
    ],
  },
  {
    id: 'premium',
    name: 'Premium Partner',
    price: 150000,
    metal: 'gold',
    description: 'Starting from ₹1,50,000 per month.',
    features: [
      'Full creative partnership',
      'Production and PR',
      'Event coverage',
      'Dedicated founder access',
      'Custom deliverables',
    ],
  },
]

export default function Pricing() {
  return (
    <section
      id="pricing"
      className="flex min-h-svh scroll-mt-28 flex-col justify-center border-t border-ink/10 px-6 py-16 lg:px-10"
    >
      <div className="mx-auto w-full max-w-7xl">
        <h2 className="text-center text-4xl font-medium leading-[1.05] tracking-tight text-ink sm:text-5xl">
          Choose your growth.
        </h2>
        <div className="theme-ink mt-8 rounded-[36px] lg:mt-10">
          <CoinPlanPicker
            plans={PLANS}
            layout="horizontal"
            currency="₹"
            eyebrow="Partnership packages"
            footnote="Prices are indicative. Every package is customised to your project. Ad spend is billed separately."
            showBilling={false}
          />
        </div>
      </div>
    </section>
  )
}
