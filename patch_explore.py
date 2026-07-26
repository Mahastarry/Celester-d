import re

with open('src/components/ExploreView.tsx', 'r') as f:
    code = f.read()

code = code.replace("  const filteredProjects = projects\n    .filter((p) => {", "  const filteredProjects = projects\n    .filter((p) => p.status !== 'DELETED')\n    .filter((p) => {")

with open('src/components/ExploreView.tsx', 'w') as f:
    f.write(code)
print("done")
