import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

old_func = """  const handleDeleteProject = async (projectId: string) => {
    setRawProjects((prev) => prev.filter((p) => p.id !== projectId));
    setRawApplications((prev) => {
      const removedApps = prev.filter((a) => a.projectId === projectId);
      if (isAuthenticated) {
        removedApps.forEach((a) => deleteApplicationFromAppwrite(a.id));
      }
      return prev.filter((a) => a.projectId !== projectId);
    });
    setRawTransactions((prev) => {
      const removedTxs = prev.filter((t) => t.projectId === projectId);
      if (isAuthenticated) {
        removedTxs.forEach((t) => deleteTransactionFromAppwrite(t.id));
      }
      return prev.filter((t) => t.projectId !== projectId);
    });

    if (isAuthenticated) {
      await deleteProjectFromAppwrite(projectId);
    }
    toast.success("Proposal deleted successfully.");
  };"""

new_func = """  const handleDeleteProject = async (projectId: string) => {
    setRawProjects((prev) => prev.map((p) => p.id === projectId ? { ...p, status: 'DELETED' } : p));
    if (isAuthenticated) {
      await updateProjectInAppwrite(projectId, { status: 'DELETED' });
    }
    toast.success("Proposal deleted successfully.");
  };"""

if old_func in code:
    code = code.replace(old_func, new_func)
    print("Replaced successfully")
else:
    print("Could not find old func")

with open('src/App.tsx', 'w') as f:
    f.write(code)
