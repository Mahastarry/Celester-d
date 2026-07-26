import re

with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

code = code.replace("const researcherProjects = projects.filter(p => p.ownerId === user.id);", "const researcherProjects = projects.filter(p => p.ownerId === user.id && p.status !== 'DELETED');")

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)
print("done")
