import re

with open('server.ts', 'r') as f:
    code = f.read()

webhook_logic = """
          if (offerId) {
            console.log(`[Webhook Engine] Processing payment.captured for Application ID: ${offerId}`);
            // ... (keep existing offerId logic but we'll re-insert it)
"""
# I'll just replace the whole block starting from `if (offerId) {` to `} catch (err: any) {`
