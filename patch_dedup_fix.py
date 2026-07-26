import re

with open('src/lib/appwrite.ts', 'r') as f:
    code = f.read()

old_logic = """  const currentUserId = auth.currentUser?.uid || getCurrentUserId() || appData.applicantId;
  const slotId = appData.slotId;
  const projectId = appData.projectId;
  
  if (currentUserId && projectId && slotId) {
    appData.applicationKey = `${currentUserId}_${projectId}_${slotId}`;"""

new_logic = """  const currentUserId = auth.currentUser?.uid || getCurrentUserId() || appData.applicantId;
  const slotId = appData.slotId || 'default';
  const projectId = appData.projectId;
  
  if (currentUserId && projectId) {
    appData.applicationKey = `${currentUserId}_${projectId}_${slotId}`;"""

code = code.replace(old_logic, new_logic)

with open('src/lib/appwrite.ts', 'w') as f:
    f.write(code)
print("done")
