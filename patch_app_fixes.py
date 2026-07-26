import re

with open('server.ts', 'r') as f:
    code = f.read()
code = code.replace("user.subscriptionStart", "user.subscriptionStartDate")
with open('server.ts', 'w') as f:
    f.write(code)

with open('src/App.tsx', 'r') as f:
    code = f.read()
code = code.replace("user.subscriptionStart", "user.subscriptionStartDate")
with open('src/App.tsx', 'w') as f:
    f.write(code)

with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()
code = code.replace("subscriptionTier", "membershipType")
with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)

print("done")
