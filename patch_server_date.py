import re

with open('server.ts', 'r') as f:
    code = f.read()

code = code.replace("const cycleStart = getCurrentBillingCycleStart(user.subscriptionStartDate);", "const cycleStart = getCurrentBillingCycleStart(user.subscriptionStartDate as string | undefined);")
code = code.replace("if (createdTime >= cycleStart)", "if (createdTime >= (cycleStart as number))")
code = code.replace("razorpay.payments.fetch", "razorpayInstance.payments.fetch")
code = code.replace("const razorpayInstance = new Razorpay", "const razorpayInstance = new (require('razorpay'))")

with open('server.ts', 'w') as f:
    f.write(code)

with open('src/App.tsx', 'r') as f:
    code = f.read()
code = code.replace("subscriptionStart:", "subscriptionStartDate:")
code = code.replace("user.subscriptionStart", "user.subscriptionStartDate")
with open('src/App.tsx', 'w') as f:
    f.write(code)

with open('src/components/MembershipView.tsx', 'r') as f:
    code = f.read()
code = code.replace("subscriptionEnd:", "// subscriptionEnd:")
with open('src/components/MembershipView.tsx', 'w') as f:
    f.write(code)
    
print("done")
