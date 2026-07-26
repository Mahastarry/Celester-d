import re

with open('src/components/MembershipView.tsx', 'r') as f:
    code = f.read()

# Add yearly note
old_render = """                  <span className={`text-xs font-mono ${plan.isPopular ? 'text-slate-400' : 'text-slate-400'}`}>
                    / {plan.period}
                  </span>
                </div>"""

new_render = """                  <span className={`text-xs font-mono ${plan.isPopular ? 'text-slate-400' : 'text-slate-400'}`}>
                    / {plan.period}
                  </span>
                </div>
                {plan.period === 'Year' && (
                  <p className="text-[10px] text-amber-600 font-mono mb-2 -mt-2">Billed annually</p>
                )}"""

code = code.replace(old_render, new_render)

with open('src/components/MembershipView.tsx', 'w') as f:
    f.write(code)
print("done")
