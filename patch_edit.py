import re

with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

# Replace editPrice state with editCompensationType
code = code.replace("const [editPrice, setEditPrice] = useState(0);", "const [editCompensationType, setEditCompensationType] = useState('Negotiable');")
code = code.replace("setEditPrice(proj.price || 0);", "setEditCompensationType(proj.compensationType || 'Negotiable');")

# In handleSaveProjectEdits
code = re.sub(r"if \(editingProject\.price !== editPrice\) changes\.push\(`Modified baseline access price to ₹\$\{.*?\}\`\);", "if (editingProject.compensationType !== editCompensationType) changes.push(`Modified compensation to ${editCompensationType}`);", code)

code = re.sub(r'price: editPrice,', 'compensationType: editCompensationType as any,', code)

# We also need to remove slotPriceInputs
code = re.sub(r'const \[slotPriceInputs.*?\] = useState<Record<string, number>>\(\{\}\);', '', code)
code = re.sub(r'const prices: Record<string, number> = \{\};', '', code)
code = re.sub(r'prices\[slot\.id\] = slot\.price;', '', code)
code = re.sub(r'setSlotPriceInputs\(prices\);', '', code)

# In handleSaveProjectEdits for slots
code = re.sub(r'const updatedPrice = slotPriceInputs\[slot\.id\] \?\? slot\.price;', '', code)
code = re.sub(r'if \(slot\.price !== updatedPrice\) changes\.push\(.*?Support fee.*?\);', '', code)
code = re.sub(r'price: updatedPrice,', '', code)

# Slot adding
code = re.sub(r'setSlotPriceInputs\(prev => \(\{\s*\.\.\.prev,\s*\[newSlotId\]:\s*editingProject\.price\s*\}\)\);', '', code)
code = re.sub(r'price: editingProject\.price,', '', code)

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)
print("done")
