import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Add onAcceptCollaboration prop to DashboardView
old_dash = """onUpdateProfile={async (updated) => {
                    if (!userProfile) return;
                    await updateDocument('users', userProfile.id, updated);
                    setUserProfile(prev => prev ? { ...prev, ...updated } : null);
                  }}"""
                  
new_dash = """onUpdateProfile={async (updated) => {
                    if (!userProfile) return;
                    await updateDocument('users', userProfile.id, updated);
                    setUserProfile(prev => prev ? { ...prev, ...updated } : null);
                  }}
                  onAcceptCollaboration={async (appId) => {
                    if (!userProfile) return;
                    try {
                      await updateDocument('applications', appId, { status: 'ACTIVE' });
                      setRawApplications(prev => prev.map(a => a.id === appId ? { ...a, status: 'ACTIVE' } as ProjectApplication : a));
                      toast.success('Collaboration accepted successfully!');
                    } catch (e) {
                      toast.error('Failed to accept collaboration');
                    }
                  }}"""
                  
code = code.replace(old_dash, new_dash)

with open('src/App.tsx', 'w') as f:
    f.write(code)
print("done")
