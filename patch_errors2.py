import re

# 1. DashboardView.tsx
with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

# Add onAcceptCollaboration prop
if 'onAcceptCollaboration?: (id: string) => void;' not in code:
    code = code.replace("onUpdateProfile?: (updatedFields: Partial<UserProfile>) => void;", "onUpdateProfile?: (updatedFields: Partial<UserProfile>) => void;\n  onAcceptCollaboration?: (id: string) => void;")

# Remove remaining slotPriceInputs and setSlotPriceInputs
code = re.sub(r'<input[\s\S]*?slotPriceInputs[\s\S]*?/>', '', code)

# Replace proj with matchedProject in one remaining place
code = re.sub(r'\{proj\.compensationType \|\| \'Negotiable\'\}', '{matchedProject?.compensationType || \'Negotiable\'}', code)

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)

# 2. ProjectDetailView.tsx
with open('src/components/ProjectDetailView.tsx', 'r') as f:
    code = f.read()

code = re.sub(r'if \(onSelectSlotAndPay\) onSelectSlotAndPay\(project\.id, selectedSlot\.id, 0\);', 'if (onApplyForSlot) onApplyForSlot(project.id, selectedSlot.id);', code)
code = re.sub(r'if \(onSelectSlotAndPay\) onSelectSlotAndPay\(project\.id, selectedSlot\.id, selectedSlot\.price\);', 'if (onApplyForSlot) onApplyForSlot(project.id, selectedSlot.id);', code)
code = re.sub(r'onSelectSlotAndPay', 'onApplyForSlot', code)

with open('src/components/ProjectDetailView.tsx', 'w') as f:
    f.write(code)

# 3. PublishProjectForm.tsx
with open('src/components/PublishProjectForm.tsx', 'r') as f:
    code = f.read()

code = code.replace("const [compensationType, setCompensationType] = useState<string>('Volunteer');", "const [compensationType, setCompensationType] = useState<'Volunteer' | 'Paid' | 'Revenue Share' | 'Equity' | 'Academic Credit' | 'Negotiable'>('Volunteer');")
code = code.replace("onChange={(e) => setCompensationType(e.target.value)}", "onChange={(e) => setCompensationType(e.target.value as any)}")

with open('src/components/PublishProjectForm.tsx', 'w') as f:
    f.write(code)

print("done")
