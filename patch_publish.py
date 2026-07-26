import re

with open('src/components/PublishProjectForm.tsx', 'r') as f:
    code = f.read()

# Replace Compensation Type label
code = code.replace("Compensation Type</label>", "Collaboration Terms</label>")
code = code.replace("compensationType === 'Paid'", "compensationType === 'Paid Opportunity'")
code = code.replace("useState<'Volunteer' | 'Paid' | 'Revenue Share' | 'Equity' | 'Academic Credit' | 'Negotiable'>('Volunteer')", "useState<'Volunteer' | 'Paid Opportunity' | 'Revenue Share' | 'Equity' | 'Academic Credit' | 'Negotiable'>('Volunteer')")
code = code.replace('<option value="Paid">Paid</option>', '<option value="Paid Opportunity">Paid Opportunity</option>')

with open('src/components/PublishProjectForm.tsx', 'w') as f:
    f.write(code)
print("done")
