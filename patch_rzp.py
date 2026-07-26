import re

with open('server.ts', 'r') as f:
    code = f.read()

code = code.replace("razorpayInstance = new Razorpay({", "const Razorpay = require('razorpay');\n      razorpayInstance = new Razorpay({")
code = code.replace("razorpay.payments.fetch", "razorpayInstance.payments.fetch")

with open('server.ts', 'w') as f:
    f.write(code)
print("done")
