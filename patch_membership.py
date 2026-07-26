import re

with open('src/components/MembershipView.tsx', 'r') as f:
    code = f.read()

# Fix membership property
code = code.replace("subscriptionTier:", "membershipType:")
code = code.replace("subscriptionStart:", "subscriptionStartDate:")

with open('src/components/MembershipView.tsx', 'w') as f:
    f.write(code)
print("done")
