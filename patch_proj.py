import re

with open('src/components/ProjectDetailView.tsx', 'r') as f:
    code = f.read()

code = code.replace("Compensation Type:", "Collaboration Terms:")
code = code.replace("compensationType", "compensationType")

with open('src/components/ProjectDetailView.tsx', 'w') as f:
    f.write(code)
print("done")
