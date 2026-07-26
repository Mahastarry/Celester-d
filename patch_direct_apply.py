import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

old_code = """    const newApp: ProjectApplication = {
      id: newAppId,
      projectId: projectId,
      projectTitle: projects.find(p => p.id === projectId)?.title || 'Research Project',
      applicantId: userProfile.id,
      applicantName: userProfile.name,
      applicantAvatar: userProfile.avatar,
      applicantEmail: userProfile.email,
      orcid: userProfile.orcid || '0000-0002-1825-0097',
      linkedin: userProfile.linkedin || 'linkedin.com/in/scholar',
      proposalBrief: `Secured role slot selection for project.`,
      status: 'SELECTED',
      appliedAt: new Date().toISOString(),
      paymentStatus: 'Unpaid',
      
      slotId: slotId
    };

    await saveApplicationToAppwrite(newApp);
    setRawApplications((prev) => [...prev, newApp]);"""

new_code = """    const newApp: ProjectApplication = {
      id: newAppId,
      projectId: projectId,
      projectTitle: projects.find(p => p.id === projectId)?.title || 'Research Project',
      applicantId: userProfile.id,
      applicantName: userProfile.name,
      applicantAvatar: userProfile.avatar,
      applicantEmail: userProfile.email,
      orcid: userProfile.orcid || '0000-0002-1825-0097',
      linkedin: userProfile.linkedin || 'linkedin.com/in/scholar',
      proposalBrief: `Secured role slot selection for project.`,
      status: 'SELECTED',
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

if old_code in code:
    code = code.replace(old_code, new_code)
    print("Replaced successfully!")
else:
    print("Not found")

with open('src/App.tsx', 'w') as f:
    f.write(code)
