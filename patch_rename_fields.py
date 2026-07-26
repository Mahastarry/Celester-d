import re

def replace_in_file(filename):
    with open(filename, 'r') as f:
        code = f.read()

    code = code.replace("subscriptionStartDate", "subscriptionStart")
    code = code.replace("subscriptionExpiryDate", "subscriptionEnd")
    code = code.replace("membershipType: tier", "subscriptionTier: tier")
    code = code.replace("membershipType: verifyData.updatedUser.membershipType", "subscriptionTier: verifyData.updatedUser.subscriptionTier")
    code = code.replace("profile.membershipType =", "profile.subscriptionTier =")
    
    with open(filename, 'w') as f:
        f.write(code)

replace_in_file('server.ts')
replace_in_file('src/App.tsx')
replace_in_file('src/components/MembershipView.tsx')
replace_in_file('src/lib/appwrite.ts')

print("Renamed fields")
