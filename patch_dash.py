import re

with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

# Replace price display in Dashboard lists with compensationType
code = re.sub(r'₹\{\(proj\.price \|\| 0\)\.toLocaleString\(\'en-IN\'\)\}', '{proj.compensationType || \'Negotiable\'}', code)
code = re.sub(r'₹\{\(slot\.price \|\| 0\)\.toLocaleString\(\'en-IN\'\)\}', '{matchedProject?.compensationType || \'Negotiable\'}', code)

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)
print("done")
