with open('src/types.ts', 'r') as f:
    code = f.read()

bad_types = """  subscriptionStartDate?: string;
  subscriptionExpiryDate?: string;"""

good_types = """  subscriptionStartDate?: string;
  subscriptionExpiryDate?: string;
  subscriptionEnd?: string;
  subscriptionStatus?: 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | string;
  subscriptionTier?: 'Explorer' | 'Scholar' | 'Plus' | 'Luminary' | string;
  paymentId?: string;
  orderId?: string;"""

code = code.replace(bad_types, good_types)
with open('src/types.ts', 'w') as f:
    f.write(code)
print("done")
