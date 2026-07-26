import re

with open('src/types.ts', 'r') as f:
    code = f.read()

code = code.replace("  compensationType?: 'Volunteer' | 'Paid' | 'Revenue Share' | 'Equity' | 'Academic Credit' | 'Negotiable';", "  compensationType?: 'Volunteer' | 'Paid' | 'Revenue Share' | 'Equity' | 'Academic Credit' | 'Negotiable';\n  costAmount?: string;")

with open('src/types.ts', 'w') as f:
    f.write(code)
print("done")
