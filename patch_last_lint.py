import re

with open('server.ts', 'r') as f:
    code = f.read()
code = code.replace("razorpay.payments.fetch", "razorpayInstance.payments.fetch")
with open('server.ts', 'w') as f:
    f.write(code)

with open('src/App.tsx', 'r') as f:
    code = f.read()
code = code.replace("subscriptionStart:", "subscriptionStartDate:")
code = code.replace("user.subscriptionStart", "user.subscriptionStartDate")
with open('src/App.tsx', 'w') as f:
    f.write(code)
print("done")
