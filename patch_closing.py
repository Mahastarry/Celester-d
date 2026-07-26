import re

with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

code = code.replace("        )} \n        {editingProject && (", "          </div>\n        )} \n        {editingProject && (")

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)

print("done")
