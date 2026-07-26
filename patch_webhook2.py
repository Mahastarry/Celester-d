import re

with open('server.ts', 'r') as f:
    code = f.read()

new_logic = """
          const email = paymentEntity.email;
          if (offerId) {
"""

code = code.replace("if (offerId) {", new_logic, 1)

subscription_logic = """
          } else if (email) {
            console.log(`[Webhook Engine] Processing subscription for email: ${email}, amount: ${paidAmount}`);
            // Find user by email
            const usersRef = await db.collection('users').where('email', '==', email).limit(1).get();
            if (!usersRef.empty) {
              const userDoc = usersRef.docs[0];
              const userData = userDoc.data();
              const userId = userDoc.id;
              
              let tier = 'Explorer';
              let durationMonths = 0;
              
              if (paidAmount === 3000 || paidAmount === 999) { // Scholar
                tier = 'Scholar';
                durationMonths = 1;
              } else if (paidAmount === 6000 || paidAmount === 2499) { // Plus
                tier = 'Plus';
                durationMonths = 1;
              } else if (paidAmount === 50000 || paidAmount === 10000) { // Luminary
                tier = 'Luminary';
                durationMonths = 12;
              } else {
                console.warn(`[Webhook Engine] Unknown subscription amount: ${paidAmount}`);
              }
              
              if (durationMonths > 0) {
                const now = new Date();
                const endDate = new Date(now);
                endDate.setMonth(endDate.getMonth() + durationMonths);
                
                await userDoc.ref.update({
                  subscriptionTier: tier,
                  membershipType: tier,
                  subscriptionStatus: 'ACTIVE',
                  isProMember: true,
                  subscriptionStartDate: now.toISOString(),
                  subscriptionEnd: endDate.toISOString(),
                  paymentId: paymentId,
                  orderId: orderId || ''
                });
                console.log(`[Webhook Engine] Successfully activated ${tier} subscription for ${email}`);
              }
            } else {
              console.warn(`[Webhook Engine] No user found with email: ${email}`);
            }
          } else {
            console.warn('[Webhook Engine] payment.captured event contains no offerId note and no email.');
          }
"""

code = code.replace("} else {\n            console.warn('[Webhook Engine] payment.captured event contains no offerId note.');\n          }", subscription_logic, 1)

with open('server.ts', 'w') as f:
    f.write(code)
print("done")
