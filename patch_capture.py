import re

with open('server.ts', 'r') as f:
    code = f.read()

old_capture = """      const updatedUser = {
        ...userData,
        subscriptionTier: tier,
        subscriptionStatus: 'ACTIVE',
        isProMember: true,
        subscriptionStart: now.toISOString(),
        subscriptionEnd: expiryDate.toISOString()
      };"""

new_capture = """      const updatedUser = {
        ...userData,
        subscriptionTier: tier,
        subscriptionStatus: 'ACTIVE',
        isProMember: true,
        subscriptionStart: now.toISOString(),
        subscriptionEnd: expiryDate.toISOString(),
        lastRazorpayPaymentId: razorpay_payment_id,
        lastRazorpayOrderId: razorpay_order_id,
        lastRazorpaySignature: razorpay_signature
      };"""

code = code.replace(old_capture, new_capture)

with open('server.ts', 'w') as f:
    f.write(code)

print("Updated server.ts with capture fields")
