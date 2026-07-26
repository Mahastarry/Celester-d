import re

with open('src/components/MembershipView.tsx', 'r') as f:
    code = f.read()

plans_def = """const pricingPlans = [
  {
    id: 'explorer',
    name: 'Explorer',
    price: 'Free',
    period: 'Month',
    badge: 'Standard',
    badgeStyle: 'bg-slate-100 text-slate-600 border-slate-200',
    isFree: true,
    isPopular: false,
    description: 'Perfect for observing independent studies.',
    features: [
      '30 proposals/month',
      '5 active collaborations',
      'Standard messaging',
      'Community forums'
    ],
    cardStyle: 'bg-white border-slate-200',
    btnStyle: 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50',
    ctaText: 'Your Plan',
    ctaUrl: null
  },
  {
    id: 'scholar',
    name: 'Scholar',
    price: '₹999',
    period: 'Month',
    badge: 'Most Popular',
    badgeStyle: 'bg-purple-900/50 text-purple-200 border-purple-500/30',
    isFree: false,
    isPopular: true,
    description: 'For active researchers and co-authors.',
    features: [
      '100 proposals/month',
      '25 active collaborations',
      'Priority applications',
      'Escrow protections',
      'Direct messaging'
    ],
    cardStyle: 'bg-slate-900 border-slate-900 text-white',
    textColor: 'text-white',
    btnStyle: 'bg-purple-500 text-white hover:bg-purple-400 border border-transparent shadow-lg shadow-purple-900/20',
    ctaText: 'Upgrade to Scholar',
    ctaUrl: null
  },
  {
    id: 'plus',
    name: 'Plus',
    price: '₹2,499',
    period: 'Month',
    badge: 'Pro',
    badgeStyle: 'bg-blue-50 text-blue-700 border-blue-200',
    isFree: false,
    isPopular: false,
    description: 'For heavy collaboration networks.',
    features: [
      '1,000 proposals/month',
      '100 active collaborations',
      'Team shared workspaces',
      'Advanced analytics',
      'Premium support'
    ],
    cardStyle: 'bg-white border-blue-200 shadow-xl shadow-blue-900/5',
    btnStyle: 'bg-blue-600 text-white hover:bg-blue-700 border border-transparent',
    ctaText: 'Upgrade to Plus',
    ctaUrl: null
  },
  {
    id: 'luminary',
    name: 'Luminary',
    price: '₹10,000',
    period: 'Year',
    badge: 'Enterprise',
    badgeStyle: 'bg-amber-100 text-amber-700 border-amber-300',
    isFree: false,
    isPopular: false,
    description: 'Ultimate unlimited research pass.',
    features: [
      'Unlimited proposals/month',
      'Unlimited active collaborations',
      'Dedicated account manager',
      'Custom API access',
      'VIP onboarding'
    ],
    cardStyle: 'bg-gradient-to-br from-amber-100 to-orange-50 border-amber-200',
    btnStyle: 'bg-amber-500 text-white hover:bg-amber-600 border border-transparent shadow-md',
    ctaText: 'Contact Sales',
    ctaUrl: 'mailto:sales@celeste.com'
  }
];"""

# Replace existing pricingPlans definition
old_plans_start = "const pricingPlans = ["
old_plans_end = "];\n\nexport default function MembershipView"

start_idx = code.find(old_plans_start)
end_idx = code.find(old_plans_end) + len("];")

if start_idx != -1 and end_idx != -1:
    code = code[:start_idx] + plans_def + code[end_idx:]
    with open('src/components/MembershipView.tsx', 'w') as f:
        f.write(code)
    print("Replaced plans def")
else:
    print("Could not find plans def")
