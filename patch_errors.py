import re

# 1. App.tsx
with open('src/App.tsx', 'r') as f:
    app_code = f.read()

# Instead of updateDocument, just update state directly (if it's not a real DB). Appwrite functions aren't imported.
app_code = re.sub(r'const updatedApp = await updateDocument\(\'applications\', appId, \{ status: \'ACTIVE\' \}\);', '', app_code)
app_code = re.sub(r'toast.success\(\'Collaboration accepted successfully!\'\);', 'toast.success(\'Collaboration accepted successfully!\');', app_code)

with open('src/App.tsx', 'w') as f:
    f.write(app_code)

# 2. DashboardView.tsx
with open('src/components/DashboardView.tsx', 'r') as f:
    dash_code = f.read()

# Fix onAcceptCollaboration missing from destructuring
dash_code = dash_code.replace("onUpdateProfile,\n  activeSubTab = 'metrics',", "onUpdateProfile,\n  onAcceptCollaboration,\n  activeSubTab = 'metrics',")

# Fix matchedProject not found in some scopes (I probably replaced `slot.price` with `matchedProject?.compensationType`)
# Since `proj.compensationType` or `project.compensationType` is available, let's replace matchedProject with proj where needed
dash_code = re.sub(r'\{matchedProject\?\.compensationType \|\| \'Negotiable\'\}', '{proj.compensationType || \'Negotiable\'}', dash_code)
dash_code = re.sub(r'\{matchedProject\?\.compensationType \|\| \'Negotiable\'\}', '{proj.compensationType || \'Negotiable\'}', dash_code)

# Remove slotPriceInputs references I missed
dash_code = re.sub(r'<input\s*type="number"\s*value=\{slotPriceInputs\[slot\.id\] \|\| slot\.price\}\s*onChange=\{\(e\) => setSlotPriceInputs\(prev => \(\{ \.\.\.prev, \[slot\.id\]: parseInt\(e\.target\.value\) \|\| 0 \}\)\)\}\s*className="px-2 py-1 bg-white border border-slate-200 rounded-md text-\[10px\] font-mono font-semibold text-slate-800 w-24 outline-none"\s*/>', '', dash_code)
dash_code = re.sub(r'const \[slotPriceInputs, setSlotPriceInputs\] = useState<Record<string, number>>\(\{\}\);', '', dash_code)

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(dash_code)

# 3. ProjectDetailView.tsx
with open('src/components/ProjectDetailView.tsx', 'r') as f:
    proj_code = f.read()

proj_code = re.sub(r'onSelectSlotAndPay\(project\.id, selectedSlot\.id, selectedSlot\.price\)', 'onApplyForSlot(project.id, selectedSlot.id)', proj_code)
proj_code = re.sub(r'onSelectSlotAndPay\(project\.id, selectedSlot\.id, 0\)', 'onApplyForSlot(project.id, selectedSlot.id)', proj_code)

with open('src/components/ProjectDetailView.tsx', 'w') as f:
    f.write(proj_code)

# 4. PublishProjectForm.tsx
with open('src/components/PublishProjectForm.tsx', 'r') as f:
    pub_code = f.read()

# Type for slotsList
pub_code = pub_code.replace("<{title: string, price: number}[]>", "<{title: string}[]>")
pub_code = pub_code.replace("compensationType,", "compensationType: compensationType as any,")

# Missing variables - I didn't clean up the JSX completely.
pub_code = re.sub(r'<div className="bg-slate-900 text-slate-400 p-5 rounded-2xl flex flex-col gap-2 relative overflow-hidden shadow-inner">[\s\S]*?<div className="flex justify-between items-center text-slate-400">[\s\S]*?</div>[\s\S]*?</div>', '', pub_code)

# Let's clean out the minFee, price, platformFee from JSX
# Wait, let me just find them and strip them
# Instead of doing that blindly, I'll run the python script.
