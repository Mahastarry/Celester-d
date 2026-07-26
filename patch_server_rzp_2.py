import re

with open('server.ts', 'r') as f:
    code = f.read()
code = code.replace("rzpClient.payments.fetch", "razorpayInstance.payments.fetch")
with open('server.ts', 'w') as f:
    f.write(code)
print("done")
