import re

with open('src/components/DashboardView.tsx', 'r') as f:
    lines = f.readlines()

new_lines = []
for i, line in enumerate(lines):
    line_num = i + 1
    
    # 1. Add onAcceptCollaboration to destructuring
    if "  onUpdateProfile," in line:
        line = "  onUpdateProfile,\n  onAcceptCollaboration,\n"
        
    if line_num in [892, 1536, 1710, 1845, 2074, 2539]:
        line = line.replace('matchedProject?', 'proj?')
            
    new_lines.append(line)

with open('src/components/DashboardView.tsx', 'w') as f:
    f.writelines(new_lines)
print("done")
