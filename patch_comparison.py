import re

with open('src/components/MembershipView.tsx', 'r') as f:
    code = f.read()

comparison_def = """const comparisonFeatures = [
  { name: 'Monthly Proposals', explorer: '30', scholar: '100', plus: '1,000', luminary: 'Unlimited' },
  { name: 'Active Collaborations', explorer: '5', scholar: '25', plus: '100', luminary: 'Unlimited' },
  { name: 'Messaging', explorer: 'Standard', scholar: 'Direct', plus: 'Priority', luminary: 'VIP' },
  { name: 'Escrow Protection', explorer: '-', scholar: 'Included', plus: 'Included', luminary: 'Included' },
  { name: 'Analytics', explorer: '-', scholar: 'Basic', plus: 'Advanced', luminary: 'Custom' },
  { name: 'Support', explorer: 'Community', scholar: 'Email', plus: 'Priority', luminary: 'Dedicated Manager' },
];

export default function MembershipView"""

code = code.replace("export default function MembershipView", comparison_def)

with open('src/components/MembershipView.tsx', 'w') as f:
    f.write(code)
print("done")
