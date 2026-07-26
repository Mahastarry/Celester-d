import re

with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

# Replace Support Fee & Platform fee line
code = re.sub(r'Support Fee: \{proj\.compensationType \|\| \'Negotiable\'\} \&bull; Platform Fee: ₹\{\(\(proj\.price \|\| 0\) \* 0\.3\)\.toLocaleString\(\'en-IN\'\)\}', 'Compensation Type: {proj.compensationType || \'Negotiable\'}', code)

# Replace priceToShow
code = re.sub(r'const priceToShow = Number\(app\.paymentAmount \|\| assignedSlot\?\.price \|\| matchedProject\?\.price \|\| 24000\);', 'const compensation = matchedProject?.compensationType || \'Negotiable\';', code)

code = re.sub(r'Fee: ₹\{\(priceToShow \|\| 0\)\.toLocaleString\(\'en-IN\'\)\}', 'Compensation: {compensation}', code)

# Replace the 20% calculations with nothing since there is no fee
code = re.sub(r'<span className="text-slate-600 font-semibold">₹\{Math\.round\(\(priceToShow \|\| 0\) \* 0\.20\)\.toLocaleString\(\'en-IN\'\)\}</span>', '<span className="text-slate-600 font-semibold">N/A</span>', code)
code = re.sub(r'<span className="text-slate-600 font-semibold">₹\{\(\(priceToShow \|\| 0\) - Math\.round\(\(priceToShow \|\| 0\) \* 0\.20\)\)\.toLocaleString\(\'en-IN\'\)\}</span>', '<span className="text-slate-600 font-semibold">N/A</span>', code)

code = re.sub(r'if \(slot\.price !== updatedPrice\) changes\.push\(.*?support fee.*?\);', '', code)

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)
print("done")
