import re

with open('src/components/MembershipView.tsx', 'r') as f:
    code = f.read()

plans_def = """const pricingPlans = [
  {
    id: 'explorer',
    name: 'Explorer',
    price: 'Free',
    isFree: true,
    isPopular: false,
    description: 'Perfect for observing independent studies.',
    features: [
      '30 proposals/month',
      '5 active collaborations',
      'Standard messaging',
      'Community forums'
    ],
    cardStyle: 'bg-white border-slate-200'
  },
  {
    id: 'scholar',
    name: 'Scholar',
    price: '₹999/mo',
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
    textColor: 'text-white'
  },
  {
    id: 'plus',
    name: 'Plus',
    price: '₹2,499/mo',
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
    cardStyle: 'bg-white border-purple-200 shadow-xl shadow-purple-900/5'
  },
  {
    id: 'luminary',
    name: 'Luminary',
    price: '₹10,000/yr',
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
    cardStyle: 'bg-gradient-to-br from-amber-100 to-orange-50 border-amber-200'
  }
];

export default function MembershipView"""

code = code.replace("export default function MembershipView", plans_def)

with open('src/components/MembershipView.tsx', 'w') as f:
    f.write(code)
print("done")
