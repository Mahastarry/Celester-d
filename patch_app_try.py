import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# For handleApplyToProject
old_apply_logic = """    const newApp: ProjectApplication = {
      ...appData,
      id: `app_${Date.now()}`,
      appliedAt: new Date().toLocaleDateString('en-IN'),
    };
    await saveApplicationToAppwrite(newApp);
    setRawApplications((prev) => [...prev, newApp]);"""

new_apply_logic = """    const newApp: ProjectApplication = {
      ...appData,
      id: `app_${Date.now()}`,
      appliedAt: new Date().toLocaleDateString('en-IN'),
    };
    try {
      await saveApplicationToAppwrite(newApp);
      setRawApplications((prev) => [...prev, newApp]);
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit application.');
      return;
    }"""

if old_apply_logic in code:
    code = code.replace(old_apply_logic, new_apply_logic)
    print("Patched handleApplyToProject")

# Also for the other place in App.tsx (around line 1224)
old_direct_apply = """    const newApp: any = {
      id: `app_${Date.now()}`,
      projectId,
      projectTitle,
      applicantId: userProfile.id,
      applicantName: userProfile.name,
      applicantAvatar: userProfile.avatar,
      applicantEmail: userProfile.email,
      proposalBrief: 'Direct application via slot reservation.',
      status: 'PENDING',
      appliedAt: new Date().toISOString(),
      paymentStatus: 'Unpaid',
      
      slotId: slotId
    };

    await saveApplicationToAppwrite(newApp);
    setRawApplications((prev) => [...prev, newApp]);"""

new_direct_apply = """    const newApp: any = {
      id: `app_${Date.now()}`,
      projectId,
      projectTitle,
      applicantId: userProfile.id,
      applicantName: userProfile.name,
      applicantAvatar: userProfile.avatar,
      applicantEmail: userProfile.email,
      proposalBrief: 'Direct application via slot reservation.',
      status: 'PENDING',
      appliedAt: new Date().toISOString(),
      paymentStatus: 'Unpaid',
      
      slotId: slotId
    };

    try {
      await saveApplicationToAppwrite(newApp);
      setRawApplications((prev) => [...prev, newApp]);
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit application.');
      return;
    }"""

if old_direct_apply in code:
    code = code.replace(old_direct_apply, new_direct_apply)
    print("Patched direct apply")

with open('src/App.tsx', 'w') as f:
    f.write(code)
