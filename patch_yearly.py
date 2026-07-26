import re

with open('src/components/MembershipView.tsx', 'r') as f:
    code = f.read()

# Add yearly note to Luminary
if 'Yearly billing only' not in code:
    code = code.replace("price: '₹144,000', // ~ $1700/yr", "price: '₹144,000', // ~ $1700/yr\n    billingCycle: 'Yearly billing only',")
    code = code.replace("                <span className=\"text-slate-500 text-sm ml-2 font-medium\">/month</span>", """                <span className="text-slate-500 text-sm ml-2 font-medium">
                  {tier.billingCycle ? `/${tier.billingCycle.split(' ')[0].toLowerCase()}` : '/month'}
                </span>
                {tier.billingCycle && (
                  <div className="text-xs text-purple-600 font-semibold mt-1">{tier.billingCycle}</div>
                )}""")

with open('src/components/MembershipView.tsx', 'w') as f:
    f.write(code)
print("done")
