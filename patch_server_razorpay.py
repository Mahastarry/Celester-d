import re

with open('server.ts', 'r') as f:
    code = f.read()

sub_endpoints = """
  app.post('/api/razorpay/subscription', express.json(), async (req, res) => {
    try {
      const { tier, userId } = req.body;
      if (!userId) {
        throw new Error("Unauthorized");
      }
      
      let price = 0;
      if (tier === 'Scholar') price = 3000;
      if (tier === 'Plus') price = 6000;
      if (tier === 'Luminary') price = 50000;
      
      if (price === 0) {
        throw new Error("Invalid tier");
      }
      
      const options = {
        amount: price * 100, // in paise
        currency: 'INR',
        receipt: `receipt_sub_${Date.now()}`,
        notes: {
          tier,
          userId
        }
      };
      
      const order = await razorpay.orders.create(options);
      res.json({
        id: order.id,
        amount: order.amount,
        currency: order.currency
      });
    } catch (error: any) {
      console.error("Subscription order error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/razorpay/subscription/verify', express.json(), async (req, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, tier, userId } = req.body;
      
      const text = `${razorpay_order_id}|${razorpay_payment_id}`;
      const generated_signature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'test_secret')
        .update(text)
        .digest('hex');

      if (generated_signature !== razorpay_signature && process.env.RAZORPAY_KEY_SECRET) {
        res.status(400).json({ error: "Invalid signature" });
        return;
      }
      
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (!userDoc.exists()) {
        throw new Error("User not found");
      }
      
      const userData = userDoc.data();
      const now = new Date();
      let expiryDate = new Date();
      if (tier === 'Luminary') {
        expiryDate.setFullYear(expiryDate.getFullYear() + 1);
      } else {
        expiryDate.setMonth(expiryDate.getMonth() + 1);
      }
      
      const updatedUser = {
        ...userData,
        membershipType: tier,
        isProMember: true,
        subscriptionStartDate: now.toISOString(),
        subscriptionExpiryDate: expiryDate.toISOString()
      };
      
      await setDoc(doc(db, 'users', userId), updatedUser, { merge: true });
      
      res.json({ success: true, updatedUser });
    } catch (error: any) {
      console.error("Subscription verification error:", error);
      res.status(500).json({ error: error.message });
    }
  });
"""

if 'app.post(\'/api/razorpay/subscription\'' not in code:
    code = code.replace("app.post('/api/razorpay/order', async (req, res) => {", sub_endpoints + "\n  app.post('/api/razorpay/order', async (req, res) => {")
    with open('server.ts', 'w') as f:
        f.write(code)
    print("Injected subscription endpoints")
else:
    print("Already injected")
