import re

with open('server.ts', 'r') as f:
    code = f.read()

limits_code = """// --- Subscription Enforcement Limits ---
const TIER_LIMITS: Record<string, { proposals: number, collaborations: number }> = {
  Explorer: { proposals: 30, collaborations: 5 },
  Scholar: { proposals: 100, collaborations: 25 },
  Plus: { proposals: 1000, collaborations: 100 },
  Luminary: { proposals: Infinity, collaborations: Infinity }
};

const getCurrentBillingCycleStart = (subStartDateStr?: string) => {
  const now = new Date();
  if (!subStartDateStr) {
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }
  const subDate = new Date(subStartDateStr);
  const startDay = subDate.getDate();
  let cycleStart = new Date(now.getFullYear(), now.getMonth(), startDay);
  if (now < cycleStart) {
    cycleStart = new Date(now.getFullYear(), now.getMonth() - 1, startDay);
  }
  return cycleStart.getTime();
};

app.post('/api/projects/save', express.json(), async (req, res) => {
    try {
        const { project, userId } = req.body;
        const firebaseUid = userId || project.ownerId || project.firebaseUid;
        if (!firebaseUid) throw new Error("Unauthorized");
        
        const existingDoc = await getDoc(doc(db, 'projects', project.id));
        const isUpdate = existingDoc.exists();
        
        if (!isUpdate) {
            const userDoc = await getDoc(doc(db, 'users', firebaseUid));
            const user = userDoc.exists() ? userDoc.data() : null;
            if (!user) throw new Error("User profile not found");
            
            const tierName = user.membershipType || 'Explorer';
            const limits = TIER_LIMITS[tierName] || TIER_LIMITS['Explorer'];
            
            const cycleStart = getCurrentBillingCycleStart(user.subscriptionStartDate);
            
            const allProjectsSnapshot = await getDocs(collection(db, 'projects'));
            let currentCycleProposals = 0;
            allProjectsSnapshot.forEach(d => {
                const p = d.data();
                if ((p.ownerId === firebaseUid || p.firebaseUid === firebaseUid)) {
                    const createdTime = p.createdAt ? new Date(p.createdAt).getTime() : 0;
                    if (createdTime >= cycleStart) {
                        currentCycleProposals++;
                    }
                }
            });
            
            if (currentCycleProposals >= limits.proposals) {
                res.status(403).json({ error: "⚠️ Subscription limit reached. Upgrade your plan to continue." });
                return;
            }
        }
        
        // Ensure firebaseUid is set properly on saveDoc fallback
        project.firebaseUid = firebaseUid;
        if (!project.userId) project.userId = firebaseUid;
        
        await setDoc(doc(db, 'projects', project.id), project, { merge: true });
        res.json({ success: true });
    } catch (error: any) {
        console.error("Save project error:", error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/applications/save', express.json(), async (req, res) => {
    try {
        const { application, userId } = req.body;
        const firebaseUid = userId || application.applicantId || application.firebaseUid;
        if (!firebaseUid) throw new Error("Unauthorized");
        
        const slotId = application.slotId || 'default';
        const projectId = application.projectId;
        const applicationKey = `${firebaseUid}_${projectId}_${slotId}`;
        application.applicationKey = applicationKey;
        
        const appsSnapshot = await getDocs(collection(db, 'applications'));
        
        let isUpdate = false;
        let existingDedup = null;
        let activeCollaborations = 0;
        let isExistingActive = false;
        
        appsSnapshot.forEach(d => {
            const a = d.data();
            if (a.id === application.id) {
                isUpdate = true;
                if (a.status === 'RESERVED' || a.status === 'ACTIVE' || a.status === 'SELECTED') {
                    isExistingActive = true;
                }
            }
            if (a.id !== application.id && (a.applicationKey === applicationKey || (a.applicantId === firebaseUid && a.projectId === projectId && (a.slotId || 'default') === slotId))) {
                existingDedup = a;
            }
            if ((a.applicantId === firebaseUid || a.firebaseUid === firebaseUid)) {
                if (a.status === 'RESERVED' || a.status === 'ACTIVE' || a.status === 'SELECTED') {
                    activeCollaborations++;
                }
            }
        });
        
        if (existingDedup) {
            const s = existingDedup.status || '';
            const isRejectedOrExpired = s === 'Rejected' || s === 'REJECTED' || s === 'Expired' || s === 'EXPIRED';
            if (!isRejectedOrExpired) {
                res.status(400).json({ error: "You have already applied for this position." });
                return;
            }
        }
        
        const userDoc = await getDoc(doc(db, 'users', firebaseUid));
        const user = userDoc.exists() ? userDoc.data() : null;
        if (!user) throw new Error("User profile not found");
        
        const tierName = user.membershipType || 'Explorer';
        const limits = TIER_LIMITS[tierName] || TIER_LIMITS['Explorer'];
        
        // If we are updating an existing active collaboration, don't count it against the limit if it was already active
        if (!isUpdate || (!isExistingActive && (application.status === 'RESERVED' || application.status === 'ACTIVE' || application.status === 'SELECTED' || application.status === 'Pending' || application.status === 'PENDING'))) {
            if (activeCollaborations >= limits.collaborations) {
                res.status(403).json({ error: "⚠️ Subscription limit reached. Upgrade your plan to continue." });
                return;
            }
        }
        
        application.firebaseUid = firebaseUid;
        if (!application.userId) application.userId = firebaseUid;
        
        await setDoc(doc(db, 'applications', application.id), application, { merge: true });
        res.json({ success: true });
    } catch (error: any) {
        console.error("Save application error:", error);
        res.status(500).json({ error: error.message });
    }
});
"""

if 'app.post(\'/api/projects/save\'' not in code:
    code = code.replace("app.post('/api/chat', async (req, res) => {", limits_code + "\n  app.post('/api/chat', async (req, res) => {")
    with open('server.ts', 'w') as f:
        f.write(code)
    print("Injected endpoints")
else:
    print("Already there")
