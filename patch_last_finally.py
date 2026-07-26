import re

with open('src/App.tsx', 'r') as f:
    code = f.read()
code = code.replace("userProfile.subscriptionStart", "userProfile.subscriptionStartDate")
with open('src/App.tsx', 'w') as f:
    f.write(code)

with open('server.ts', 'r') as f:
    code = f.read()
code = code.replace("razorpay.orders.create", "razorpayInstance.orders.create")
code = code.replace("const razorpay =", "const razorpayInstance =")
with open('server.ts', 'w') as f:
    f.write(code)

print("done")
