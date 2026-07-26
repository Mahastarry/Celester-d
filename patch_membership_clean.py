import re

with open('src/components/MembershipView.tsx', 'r') as f:
    code = f.read()

verify_section_start = code.find('{/* ==================== PAYMENT VERIFICATION SECTION ==================== */}')
verify_section_end = code.find('{/* Transparent Pricing (Platform Fee Section) */}')

if verify_section_start != -1 and verify_section_end != -1:
    code = code[:verify_section_start] + code[verify_section_end:]
    print("Removed manual verification section")
else:
    print("Manual verification section not found")

with open('src/components/MembershipView.tsx', 'w') as f:
    f.write(code)
