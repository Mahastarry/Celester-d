with open('src/components/DashboardView.tsx', 'r') as f:
    lines = f.readlines()

new_lines = []
for i, line in enumerate(lines):
    new_lines.append(line)
    if '<span>Change</span>' in line or 'Change</span>' in line:
        if 'className="text-[9px] text-white font-mono font-bold mt-1 uppercase"' in line:
            # We found the line where the cut happened
            new_lines.append('                    <input type="file" accept="image/*" className="hidden" />\n')
            new_lines.append('                  </label>\n')
            new_lines.append('                </div>\n')

with open('src/components/DashboardView.tsx', 'w') as f:
    f.writelines(new_lines)
print("done")
