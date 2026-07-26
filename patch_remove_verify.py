import re

with open('src/components/MembershipView.tsx', 'r') as f:
    code = f.read()

start_index = code.find('  const handleVerifyPaymentId = async () => {')
if start_index != -1:
    end_index = code.find('  };', start_index)
    if end_index != -1:
        # Find next '};' if any, but since we know it ends at line 208 roughly, let's just use regex or find next function
        end_index = code.find('  // ----------------------------------------------------------------', start_index)
        if end_index == -1:
            end_index = code.find('  return (', start_index)
        
        code = code[:start_index] + code[end_index:]
        print("Removed handleVerifyPaymentId")

with open('src/components/MembershipView.tsx', 'w') as f:
    f.write(code)

