import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Add onAcceptCollaboration logic
old_props = """onSelectSlotAndPay={handleSelectSlotAndPay}
              onUpdateProject={handleUpdateProject}
              applications={rawApplications}
              onJoin={() => {"""

new_props = """onSelectSlotAndPay={handleSelectSlotAndPay}
              onUpdateProject={handleUpdateProject}
              applications={rawApplications}
              onAcceptCollaboration={async (appId) => {
                if (!userProfile) return;
                try {
                  const updatedApp = await updateDocument('applications', appId, { status: 'ACTIVE' });
                  setRawApplications(prev => prev.map(a => a.id === appId ? { ...a, status: 'ACTIVE' } as ProjectApplication : a));
                  toast.success('Collaboration accepted successfully!');
                } catch (e) {
                  toast.error('Failed to accept collaboration');
                }
              }}
              onJoin={() => {"""

code = code.replace(old_props, new_props)

with open('src/App.tsx', 'w') as f:
    f.write(code)
print("done")
