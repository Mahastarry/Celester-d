import re

with open('src/lib/appwrite.ts', 'r') as f:
    code = f.read()

old_logic = "       (a.applicantId === currentUserId && a.projectId === projectId && a.slotId === slotId)) &&"
new_logic = "       (a.applicantId === currentUserId && a.projectId === projectId && (a.slotId || 'default') === slotId)) &&"

if old_logic in code:
    code = code.replace(old_logic, new_logic)
    print("Replaced successfully")
else:
    print("Not found")

with open('src/lib/appwrite.ts', 'w') as f:
    f.write(code)
