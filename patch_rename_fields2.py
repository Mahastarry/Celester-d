import re

def replace_in_file(filename):
    with open(filename, 'r') as f:
        code = f.read()

    code = code.replace("user.membershipType", "user.subscriptionTier")
    code = code.replace("profile.membershipType =", "profile.subscriptionTier =")
    
    with open(filename, 'w') as f:
        f.write(code)

replace_in_file('server.ts')
replace_in_file('src/App.tsx')

print("Renamed remaining fields")
