import re

with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

# Add ArrowRight to imports if not there
if 'ArrowRight' not in code.split('\n')[7]:
    code = code.replace("import { \n  Award", "import { \n  ArrowRight,\n  Award")

# Replace app.createdAt -> (app as any).createdAt
code = code.replace("{app.createdAt}", "{(app as any).createdAt}")
code = code.replace("{app.coverLetter}", "{(app as any).coverLetter}")

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)
print("done")
