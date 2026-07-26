import re

with open('server.ts', 'r') as f:
    code = f.read()

code = code.replace("subscriptionTier: tier,", "subscriptionTier: tier,\n        subscriptionStatus: 'ACTIVE',")

with open('server.ts', 'w') as f:
    f.write(code)

print("Added ACTIVE status")
