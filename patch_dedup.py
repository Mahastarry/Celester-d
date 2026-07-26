import re

with open('src/lib/appwrite.ts', 'r') as f:
    code = f.read()

new_func = """export async function saveApplicationToAppwrite(appData: any): Promise<void> {
  if (!checkRateLimit('applications', 10, 60000)) {
    throw new Error('Rate limit exceeded: Too many applications submitted. Please wait a minute.');
  }

  const currentUserId = auth.currentUser?.uid || getCurrentUserId() || appData.applicantId;
  const slotId = appData.slotId;
  const projectId = appData.projectId;
  
  if (currentUserId && projectId && slotId) {
    appData.applicationKey = `${currentUserId}_${projectId}_${slotId}`;
    
    // Deduplication check
    const existingApps = await fetchDocs('applications');
    const existing = existingApps.find((a: any) => 
      (a.applicationKey === appData.applicationKey || 
       (a.applicantId === currentUserId && a.projectId === projectId && a.slotId === slotId)) &&
      a.id !== appData.id // Ignore self if updating
    );
    
    if (existing) {
      const activeStatuses = ['SELECTED', 'RESERVED', 'ACTIVE', 'COMPLETED', 'Approved', 'Pending', 'OWNER_PAYMENT_PENDING', 'OWNER_PAYMENT_SUBMITTED'];
      // User says: Block if SELECTED, RESERVED, ACTIVE, COMPLETED
      // User says: Only allow reapplication if Status == REJECTED or Status == EXPIRED
      const s = existing.status || '';
      const isRejectedOrExpired = s === 'Rejected' || s === 'REJECTED' || s === 'Expired' || s === 'EXPIRED';
      
      if (!isRejectedOrExpired) {
        throw new Error("You have already applied for this position.");
      }
    }
  }

  await saveDoc('applications', appData.id, appData);
}"""

# Replace existing saveApplicationToAppwrite
code = re.sub(r"export async function saveApplicationToAppwrite\(appData: any\): Promise<void> \{.*?await saveDoc\('applications', appData\.id, appData\);\n\}", new_func, code, flags=re.DOTALL)

with open('src/lib/appwrite.ts', 'w') as f:
    f.write(code)
print("done")
