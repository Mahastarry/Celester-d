import re

with open('server.ts', 'r') as f:
    code = f.read()

# I also need to make sure I import `query`, `where`, `limit`, `getDocs`, `collection`, `updateDoc`, `doc` from 'firebase/firestore'
# The error was in this block:
bad_db_query = """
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
"""

good_db_query = """
            // Find user by email
            // Use Appwrite or fallback to Firestore
            let foundUser = null;
            let userId = null;
            
            try {
              const usersRef = collection(db, 'users');
              const q = query(usersRef, where('email', '==', email), limit(1));
              const querySnapshot = await getDocs(q);
              
              if (!querySnapshot.empty) {
                const userDoc = querySnapshot.docs[0];
                foundUser = userDoc.data();
                userId = userDoc.id;
              }
            } catch (e) {
              console.error("[Webhook Engine] Error finding user in Firestore:", e);
            }
            
            if (userId && foundUser) {
              let tier = 'Explorer';
              let durationMonths = 0;
              
              if (paidAmount === 300000 || paidAmount === 99900) { // Scholar
                tier = 'Scholar';
                durationMonths = 1;
              } else if (paidAmount === 600000 || paidAmount === 249900) { // Plus
                tier = 'Plus';
                durationMonths = 1;
              } else if (paidAmount === 5000000 || paidAmount === 1000000) { // Luminary
                tier = 'Luminary';
                durationMonths = 12;
              } else {
                console.warn(`[Webhook Engine] Unknown subscription amount: ${paidAmount}`);
              }
              
              if (durationMonths > 0) {
                const now = new Date();
                const endDate = new Date(now);
                endDate.setMonth(endDate.getMonth() + durationMonths);
                
                try {
                  const docRef = doc(db, 'users', userId);
                  await updateDoc(docRef, {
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
                } catch(e) {
                  console.error("[Webhook Engine] Error updating user in Firestore:", e);
                }
              }
            } else {
              console.warn(`[Webhook Engine] No user found with email: ${email}`);
            }
"""

code = code.replace(bad_db_query, good_db_query)
with open('server.ts', 'w') as f:
    f.write(code)
print("done")
