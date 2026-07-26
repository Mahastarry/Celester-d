import re
with open('src/components/MembershipView.tsx', 'r') as f:
    code = f.read()

old_button_block = """                ) : (
                  <a
                    id={`${plan.id}-payment-link`}
                    href={plan.ctaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full py-3 text-center text-xs font-bold font-mono rounded-2xl border transition-all hover:scale-[1.02] flex items-center justify-center gap-1.5 ${plan.btnStyle}`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    {plan.ctaText}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}"""

new_button_block = """                ) : plan.ctaUrl ? (
                  <a
                    id={`${plan.id}-payment-link`}
                    href={plan.ctaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full py-3 text-center text-xs font-bold font-mono rounded-2xl border transition-all hover:scale-[1.02] flex items-center justify-center gap-1.5 ${plan.btnStyle}`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    {plan.ctaText}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <button
                    id={`${plan.id}-btn`}
                    onClick={() => handleSubscribe(plan)}
                    className={`w-full py-3 text-center text-xs font-bold font-mono rounded-2xl border transition-all hover:scale-[1.02] flex items-center justify-center gap-1.5 ${plan.btnStyle}`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    {plan.ctaText}
                  </button>
                )}"""

code = code.replace(old_button_block, new_button_block)
with open('src/components/MembershipView.tsx', 'w') as f:
    f.write(code)
print("done")
