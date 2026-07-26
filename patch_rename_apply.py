import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

code = code.replace("onSelectSlotAndPay={handleApplyForSlot}", "onApplyForSlot={handleApplyForSlot}")
code = re.sub(r'const handleApplyForSlot = async \(projectId: string, slotId: string, price: number\) => \{', 'const handleApplyForSlot = async (projectId: string, slotId: string) => {', code)
code = re.sub(r'paymentAmount: price,', '', code)
code = re.sub(r'paymentStatus: \'PENDING\',', '', code)
code = re.sub(r'step1Status: \'Pending\',', '', code)

with open('src/App.tsx', 'w') as f:
    f.write(code)

with open('src/components/ProjectDetailView.tsx', 'r') as f:
    code = f.read()

code = code.replace("onSelectSlotAndPay?: (projectId: string, slotId: string, price: number) => void;", "onApplyForSlot?: (projectId: string, slotId: string) => void;")
code = code.replace("onSelectSlotAndPay,", "onApplyForSlot,")
code = re.sub(r'if \(onSelectSlotAndPay\) onSelectSlotAndPay\(project\.id, selectedSlot\.id, selectedSlot\.price\);', 'if (onApplyForSlot) onApplyForSlot(project.id, selectedSlot.id);', code)
code = re.sub(r'if \(onSelectSlotAndPay\) onSelectSlotAndPay\(project\.id, selectedSlot\.id, 0\);', 'if (onApplyForSlot) onApplyForSlot(project.id, selectedSlot.id);', code)

with open('src/components/ProjectDetailView.tsx', 'w') as f:
    f.write(code)

print("done")
