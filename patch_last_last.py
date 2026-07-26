import re

with open('src/components/DashboardView.tsx', 'r') as f:
    lines = f.readlines()

new_lines = []
skip_next = False
for i, line in enumerate(lines):
    if "  onAcceptCollaboration," in line:
        if skip_next:
            continue
        skip_next = True
        
    if "{proj?.compensationType || 'Negotiable'}" in line:
        line = line.replace("{proj?.compensationType || 'Negotiable'}", "{approveSelection.proj?.compensationType || 'Negotiable'}")
        
    new_lines.append(line)

with open('src/components/DashboardView.tsx', 'w') as f:
    f.writelines(new_lines)
print("done")
