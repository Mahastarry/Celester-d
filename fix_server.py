import re

with open('server.ts', 'r') as f:
    code = f.read()

# Fix the accidental replacement around line 654
bad_logic = """
          const email = paymentEntity.email;
          if (offerId) {
"""
code = code.replace(bad_logic, "if (offerId) {", 1)

# Now fix the correct one in webhook
old_webhook_logic = """          const offerId = paymentEntity.notes?.offerId;

          if (offerId) {"""

new_webhook_logic = """          const offerId = paymentEntity.notes?.offerId;
          const email = paymentEntity.email;

          if (offerId) {"""
code = code.replace(old_webhook_logic, new_webhook_logic)

# Also fix `db.collection('users')` since we don't use firestore directly in server usually, wait, `db` might be initialized?
# The errors said: `Property 'collection' does not exist on type 'Firestore'`
# Let's check how users are fetched. `db` is imported as `const { db } = require('./firebase');` wait no, this is Appwrite/Firestore abstracted.
