import re

with open('src/lib/appwrite.ts', 'r') as f:
    code = f.read()

# Replace saveProjectToAppwrite
old_save_project = """export async function saveProjectToAppwrite(project: any): Promise<void> {
  await saveDoc('projects', project.id, project);
}"""

new_save_project = """export async function saveProjectToAppwrite(project: any): Promise<void> {
  if (IS_PLACEHOLDER) {
    const res = await fetch('/api/projects/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project, userId: getCurrentUserId() })
    });
    if (!res.ok) {
      const { error } = await res.json();
      throw new Error(error || 'Failed to save project');
    }
    
    // Also update local cache so UI is responsive
    const cache = getCache('projects');
    const existing = cache.find(item => item.id === project.id) || {};
    const updatedCache = cache.filter(item => item.id !== project.id);
    updatedCache.push({ ...existing, ...project });
    setCache('projects', updatedCache);
  } else {
    await saveDoc('projects', project.id, project);
  }
}"""

code = code.replace(old_save_project, new_save_project)

# Replace updateProjectInAppwrite
old_update_project = """export async function updateProjectInAppwrite(id: string, data: any): Promise<void> {
  const cache = getCache('projects');
  const matched = cache.find(p => p.id === id);
  if (matched) {
    const next = { ...matched, ...data, id };
    setCache('projects', cache.map(item => item.id === id ? next : item));
  }
  await saveDoc('projects', id, data);
}"""

new_update_project = """export async function updateProjectInAppwrite(id: string, data: any): Promise<void> {
  if (IS_PLACEHOLDER) {
    const cache = getCache('projects');
    const matched = cache.find(p => p.id === id) || {};
    const next = { ...matched, ...data, id };
    
    const res = await fetch('/api/projects/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project: next, userId: getCurrentUserId() })
    });
    if (!res.ok) {
      const { error } = await res.json();
      throw new Error(error || 'Failed to update project');
    }
    
    setCache('projects', cache.map(item => item.id === id ? next : item));
  } else {
    const cache = getCache('projects');
    const matched = cache.find(p => p.id === id);
    if (matched) {
      const next = { ...matched, ...data, id };
      setCache('projects', cache.map(item => item.id === id ? next : item));
    }
    await saveDoc('projects', id, data);
  }
}"""

code = code.replace(old_update_project, new_update_project)

# Replace saveApplicationToAppwrite
# Use regex because it was already modified heavily earlier
old_save_app_match = re.search(r"export async function saveApplicationToAppwrite\(appData: any\): Promise<void> \{.*?await saveDoc\('applications', appData\.id, appData\);\n\}", code, flags=re.DOTALL)
if old_save_app_match:
    old_save_app = old_save_app_match.group(0)
    
    new_save_app = """export async function saveApplicationToAppwrite(appData: any): Promise<void> {
  if (!checkRateLimit('applications', 10, 60000)) {
    throw new Error('Rate limit exceeded: Too many applications submitted. Please wait a minute.');
  }

  if (IS_PLACEHOLDER) {
    const res = await fetch('/api/applications/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ application: appData, userId: getCurrentUserId() })
    });
    
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to save application');
    }
    
    // Also update local cache
    const cache = getCache('applications');
    const existing = cache.find(item => item.id === appData.id) || {};
    const updatedCache = cache.filter(item => item.id !== appData.id);
    updatedCache.push({ ...existing, ...appData });
    setCache('applications', updatedCache);
  } else {
    // For non-placeholder (real Appwrite), do standard dedup
    const currentUserId = auth.currentUser?.uid || getCurrentUserId() || appData.applicantId;
    const slotId = appData.slotId || 'default';
    const projectId = appData.projectId;
    
    if (currentUserId && projectId) {
      appData.applicationKey = `${currentUserId}_${projectId}_${slotId}`;
      const existingApps = await fetchDocs('applications');
      const existing = existingApps.find((a: any) => 
        (a.applicationKey === appData.applicationKey || 
         (a.applicantId === currentUserId && a.projectId === projectId && (a.slotId || 'default') === slotId)) &&
        a.id !== appData.id
      );
      
      if (existing) {
        const s = existing.status || '';
        const isRejectedOrExpired = s === 'Rejected' || s === 'REJECTED' || s === 'Expired' || s === 'EXPIRED';
        if (!isRejectedOrExpired) {
          throw new Error("You have already applied for this position.");
        }
      }
    }
    await saveDoc('applications', appData.id, appData);
  }
}"""
    code = code.replace(old_save_app, new_save_app)
    print("Replaced saveApplication")
else:
    print("Could not find saveApplicationToAppwrite")

with open('src/lib/appwrite.ts', 'w') as f:
    f.write(code)
