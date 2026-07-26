import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

code = code.replace("membershipType: 'Explorer',", "subscriptionTier: 'Explorer',\n              subscriptionStatus: 'INACTIVE',")

with open('src/App.tsx', 'w') as f:
    f.write(code)

print("Updated create profile")
