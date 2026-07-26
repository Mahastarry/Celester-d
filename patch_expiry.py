import re

with open('src/lib/appwrite.ts', 'r') as f:
    code = f.read()

expiry_logic = """export async function fetchApplicationsFromAppwrite(): Promise<any[]> {
  const apps = await fetchDocs('applications');
  
  // Client-side 24-hour expiry check simulation
  const now = Date.now();
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  
  let modified = false;
  const updatedApps = apps.map((app: any) => {
    if (app.status === 'Approved' && app.paymentStatus !== 'Paid' && app.createdAt) {
      const createdTime = new Date(app.createdAt).getTime();
      if (now - createdTime > ONE_DAY_MS) {
        // Expire the application
        app.status = 'Expired';
        modified = true;
        // Optionally update in db asynchronously
        saveDoc('applications', app.id, app).catch(console.error);
      }
    }
    return app;
  });
  
  return updatedApps;
}"""

if "fetchApplicationsFromAppwrite" in code:
    code = re.sub(r'export async function fetchApplicationsFromAppwrite\(\): Promise<any\[\]> \{\s*return await fetchDocs\(\'applications\'\);\s*\}', expiry_logic, code)

with open('src/lib/appwrite.ts', 'w') as f:
    f.write(code)
print("done")
