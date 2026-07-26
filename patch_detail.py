import re

with open('src/components/ProjectDetailView.tsx', 'r') as f:
    code = f.read()

# Replace price display
code = code.replace("COLLABORATION FEE", "COMPENSATION TYPE")
code = re.sub(r'₹\{slot\.price\.toLocaleString\(\'en-IN\'\)\}', '{project.compensationType || \'Negotiable\'}', code)
code = re.sub(r'₹\{selectedSlot\.price\.toLocaleString\(\'en-IN\'\)\}', '{project.compensationType || \'Negotiable\'}', code)

with open('src/components/ProjectDetailView.tsx', 'w') as f:
    f.write(code)
print("done")
