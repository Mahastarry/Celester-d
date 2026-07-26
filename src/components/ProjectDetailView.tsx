/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  saveDiscussionToAppwrite, 
  fetchDiscussionsFromAppwrite, 
  deleteDiscussionFromAppwrite,
  client,
  DATABASE_ID,
  IS_PLACEHOLDER
} from '../lib/appwrite';
import { db, onSnapshot, collection, query, where, doc, getDoc, getDocs } from '../lib/firebase';
import { 
  ArrowLeft, Calendar, User, DollarSign, Award, CheckCircle2, 
  Clock, Sparkles, BookOpen, FileText, Send, ChevronRight, HelpCircle, Star, Download, MessageSquare,
  ShieldCheck, Trash2, UploadCloud, CreditCard, Copy, Check, Lock
} from 'lucide-react';
import { ResearchProject, DiscussionPost, UserProfile, getAvatarUrl, ProjectApplication, formatCompensation, isSuperAdmin } from '../types';
import { useToast } from './Toast';

interface ProjectDetailViewProps {
  project: ResearchProject;
  user: UserProfile | null;
  onBack: () => void;
  onJoin: () => void;
  isJoined: boolean;
  onApplyForSlot?: (projectId: string, slotId: string) => void;
  onUpdateProject?: (project: ResearchProject) => void;
  applications?: ProjectApplication[];
  onAcceptCollaboration?: (applicationId: string) => void;
  onNavigate?: (tab: string) => void;
}

export default function ProjectDetailView({
  project: initialProject,
  user,
  onBack,
  onJoin,
  isJoined,
  onApplyForSlot,
  onUpdateProject,
  applications = [],
  onAcceptCollaboration,
  onNavigate,
}: ProjectDetailViewProps) {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'collaborators' | 'discussion' | 'booking'>('overview');
  const [copiedUpi, setCopiedUpi] = useState(false);

  const [fullProject, setFullProject] = useState<ResearchProject | null>(null);
  const [isUnlocked, setIsUnlocked] = useState<boolean | null>(null);
  const [isUnlocking, setIsUnlocking] = useState<boolean>(false);
  const [unlockedCount, setUnlockedCount] = useState<number>(0);
  const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);

  const getUnlockLimitForTier = (tierStr: string | undefined) => {
    if (isSuperAdmin(user)) return Infinity;
    const tier = (tierStr || 'Explorer').toLowerCase();
    if (tier === 'scholar') return 20;
    if (tier === 'plus') return 100;
    if (tier === 'luminary') return Infinity;
    return 5; // Default Explorer limit
  };

  const userTier = user?.subscriptionTier || user?.membershipType || user?.membership || 'Explorer';
  const unlockLimit = getUnlockLimitForTier(userTier);

  useEffect(() => {
    let active = true;
    if (!user) {
      setIsUnlocked(false);
      return;
    }

    // Owner always has access
    if (initialProject.ownerId === user.id) {
      setIsUnlocked(true);
      setFullProject(initialProject);
      return;
    }

    async function checkAndLoad() {
      try {
        // Fetch remaining unlocks count
        const unlocksSnapshot = await getDocs(query(collection(db, 'project_unlocks'), where('userId', '==', user.id)));
        if (active) {
          setUnlockedCount(unlocksSnapshot.size);
        }

        // Try to fetch protected details
        const detailsDoc = await getDoc(doc(db, 'project_details', initialProject.id));
        if (detailsDoc.exists() && active) {
          const detailsData = detailsDoc.data();
          setFullProject({
            ...initialProject,
            ...detailsData
          } as ResearchProject);
          setIsUnlocked(true);
        } else if (active) {
          // If detailsDoc doesn't exist, check if there's an unlock record or fallback (retrocompatibility)
          const unlockId = `${user.id}_${initialProject.id}`;
          const unlockDoc = await getDoc(doc(db, 'project_unlocks', unlockId));
          if (unlockDoc.exists()) {
            setFullProject(initialProject);
            setIsUnlocked(true);
          } else {
            setIsUnlocked(false);
          }
        }
      } catch (err) {
        console.warn("Project details read restricted (locked):", err);
        if (active) {
          setIsUnlocked(false);
        }
      }
    }

    checkAndLoad();
    return () => {
      active = false;
    };
  }, [initialProject, user]);

  const handleUnlockProject = async () => {
    if (!user) {
      toast.info("Please sign in to unlock research projects.");
      return;
    }
    setIsUnlocking(true);
    try {
      const res = await fetch('/api/projects/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: initialProject.id, userId: user.id })
      });
      if (res.ok) {
        toast.success('Project unlocked successfully! Full materials are now accessible.');
        
        // Load details
        const detailsDoc = await getDoc(doc(db, 'project_details', initialProject.id));
        if (detailsDoc.exists()) {
          const detailsData = detailsDoc.data();
          setFullProject({
            ...initialProject,
            ...detailsData
          } as ResearchProject);
        } else {
          setFullProject(initialProject);
        }
        setIsUnlocked(true);

        // Refresh unlocks count
        const unlocksSnapshot = await getDocs(query(collection(db, 'project_unlocks'), where('userId', '==', user.id)));
        setUnlockedCount(unlocksSnapshot.size);
      } else {
        const errData = await res.json();
        if (res.status === 403) {
          setShowUpgradeModal(true);
        } else {
          toast.error(errData.error || 'Failed to unlock project.');
        }
      }
    } catch (err: any) {
      toast.error('Failed to unlock project. Please try again.');
    } finally {
      setIsUnlocking(false);
    }
  };

  const handleCopyUpi = (upiId: string) => {
    navigator.clipboard.writeText(upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };
  
  const project = fullProject || initialProject;
  const myApp = (applications || []).find(a => a.projectId === initialProject.id && a.applicantId === user?.id);
  const slots = project.slotsDetails || [];
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  useEffect(() => {
    if (slots.length > 0 && !selectedSlotId) {
      setSelectedSlotId(slots[0].id);
    }
  }, [slots, selectedSlotId]);

  const selectedSlot = slots.find((s: any) => s.id === selectedSlotId);

  // Count only RESERVED and ACTIVE positions as collaborations
  const userActiveCollaborations = (applications || []).filter(
    (a) => a.applicantId === user?.id && (a.status === 'RESERVED' || a.status === 'ACTIVE')
  );
  const activeCollaborationsCount = userActiveCollaborations.length;

  const getLimitForTier = (tierStr: string | undefined) => {
    if (isSuperAdmin(user)) return Infinity;
    const tier = (tierStr || 'Explorer').toLowerCase();
    if (tier === 'scholar') return 25;
    if (tier === 'plus') return 100;
    if (tier === 'luminary') return Infinity;
    return 5; // Default Explorer limit
  };

  const maxCollaborations = getLimitForTier(userTier);
  const isCollaborationLimitReached = activeCollaborationsCount >= maxCollaborations;
  const isOwner = project.ownerId === user?.id;
  
  // Local state for interactive discussion board - initialized empty (NO mock comments)
  const [discussions, setDiscussions] = useState<DiscussionPost[]>([]);

  // Local state for registering/uploading a file/dataset
  const [newFileName, setNewFileName] = useState('');
  const [newFileCategory, setNewFileCategory] = useState<'Dataset' | 'Literature' | 'Code' | 'Draft'>('Dataset');
  const [newFileSize, setNewFileSize] = useState('');
  const [showUploadForm, setShowUploadForm] = useState(false);

  const handleDeleteFile = async (fileId: string) => {
    if (!onUpdateProject) return;
    const updatedFiles = (project.files || []).filter((f: any) => f.id !== fileId);
    const updatedProj = {
      ...project,
      files: updatedFiles,
    };
    try {
      await onUpdateProject(updatedProj);
    } catch (e) {
      console.error("Failed to delete scientific file asset:", e);
    }
  };

  const handleUploadFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateProject || !user || !newFileName.trim()) return;

    const sizeStr = newFileSize.trim() ? newFileSize.trim() : `${(Math.random() * 20 + 1).toFixed(1)} MB`;
    const newFile = {
      id: `f_${Date.now()}`,
      name: newFileName.trim().endsWith('.pdf') || newFileName.trim().endsWith('.json') || newFileName.trim().endsWith('.csv') || newFileName.trim().endsWith('.zip') || newFileName.trim().endsWith('.py')
        ? newFileName.trim()
        : `${newFileName.trim()}.zip`,
      size: sizeStr,
      uploadedBy: user.name,
      uploadedAt: new Date().toISOString().split('T')[0],
      category: newFileCategory
    };

    const updatedFiles = [...(project.files || []), newFile];
    const updatedProj = {
      ...project,
      files: updatedFiles,
    };

    try {
      await onUpdateProject(updatedProj);
      setNewFileName('');
      setNewFileSize('');
      setShowUploadForm(false);
    } catch (e) {
      console.error("Failed to register scientific file asset:", e);
    }
  };

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    async function loadDiscussions() {
      try {
        const posts = await fetchDiscussionsFromAppwrite(project.id);
        if (!active) return;
        posts.sort((a, b) => b.id.localeCompare(a.id));
        setDiscussions(posts);
      } catch (err) {
        console.error("Failed to load discussions from persistent database:", err);
      }
    }

    loadDiscussions();

    // Set up real-time sync
    if (!IS_PLACEHOLDER) {
      try {
        const sub = client.subscribe(
          `databases.${DATABASE_ID}.collections.discussions.documents`,
          () => {
            loadDiscussions();
          }
        );
        unsubscribe = () => sub();
      } catch (e) {
        console.warn("Real-time subscription for discussions failed:", e);
      }
    } else {
      try {
        // Firestore real-time sync for discussions
        const q = query(collection(db, 'discussions'), where('projectId', '==', project.id));
        const unsubFirestore = onSnapshot(q, (snapshot) => {
          if (!active) return;
          const rawPosts = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as any));
          
          const mockAuthors = [
            'Dr. Sarah Jenkins',
            'Sarah Jenkins',
            'Dr. Evelyn Vance',
            'Evelyn Vance',
            'Prof. James Finch',
            'James Finch',
            'Evelyn',
            'Sarah',
            'James'
          ];
          
          const posts = rawPosts.filter((d: any) => {
            const isMockPost = d.isMock || 
                               d.id?.includes('_mock_') || 
                               mockAuthors.includes(d.authorName) || 
                               (d.content && d.content.toLowerCase().includes('lorem ipsum')) ||
                               (d.content && d.content.toLowerCase().includes('placeholder comment'));
                               
            if (isMockPost) {
              deleteDiscussionFromAppwrite(d.id).catch(e => {
                console.warn(`Failed to clean mock discussion post ${d.id}:`, e);
              });
              return false;
            }
            return true;
          });

          posts.sort((a, b) => b.id.localeCompare(a.id));
          setDiscussions(posts);
        });
        unsubscribe = () => {
          unsubFirestore();
        };
      } catch (e) {
        console.warn("Firestore real-time subscription for discussions failed:", e);
      }
    }

    const interval = setInterval(loadDiscussions, 4000);

    return () => {
      active = false;
      if (unsubscribe) {
        unsubscribe();
      }
      clearInterval(interval);
    };
  }, [project.id]);

  const [newMessage, setNewMessage] = useState('');

  const handlePostMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    const post: DiscussionPost = {
      id: `d_post_${Date.now()}`,
      projectId: project.id,
      authorName: user.name,
      authorAvatar: getAvatarUrl(user.avatar),
      authorRole: user.role,
      content: newMessage,
      timestamp: 'Just now',
      replies: []
    };

    if (user && user.id) {
      await saveDiscussionToAppwrite(post);
    } else {
      setDiscussions([post, ...discussions]);
    }

    if (onUpdateProject) {
      const currentCount = project.discussionsCount || 0;
      const updatedProj = {
        ...project,
        discussionsCount: currentCount + 1
      };
      await onUpdateProject(updatedProj);
    }

    setNewMessage('');
  };

  const handleDeleteDiscussion = async (discId: string) => {
    try {
      await deleteDiscussionFromAppwrite(discId);
      setDiscussions(prev => prev.filter(d => d.id !== discId));
    } catch (e) {
      console.error("Failed to delete discussion post:", e);
    }
  };

  const tabs: { id: typeof activeTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'booking', label: 'Reserve Position' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'collaborators', label: 'Collaborators' },
    { id: 'discussion', label: 'Discussion Board' },
  ];

  return (
    <div className="flex-1 overflow-y-auto px-6 py-8">
      {/* Back button */}
      <button
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-1 text-xs font-bold font-mono text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>BACK TO WORKSPACE</span>
      </button>

      {/* Hero Banner Area */}
      <div className="relative rounded-2xl border border-slate-200 overflow-hidden shadow-sm mb-8 bg-slate-900 text-white min-h-[220px] flex flex-col justify-end p-6 md:p-8">
        <div className="absolute inset-0 bg-cover bg-center opacity-45 mix-blend-overlay" style={{ backgroundImage: `url(${project.coverImage})` }} />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold font-mono px-2 py-0.5 bg-purple-500/20 text-purple-300 rounded border border-purple-500/30">
                {project.researchArea}
              </span>
            </div>
            <h1 className="font-display font-bold text-2xl md:text-3xl tracking-tight text-white leading-tight">
              {project.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300 font-mono mt-1">
              <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> Lead: {project.ownerName}</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Duration: {project.duration}</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-purple-400" /> Open Slots: {project.openSlots} Left</span>
            </div>
          </div>

          <div className="relative z-10 flex flex-col gap-1.5 bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20 min-w-[200px] text-right">
            <span className="text-[10px] font-bold font-mono text-slate-300 uppercase block leading-none">COLLABORATION SLOTS</span>
            <span className="text-2xl font-bold font-mono text-white leading-tight">{(project.slotsDetails || []).length || project.openSlots} Positions</span>
            <span className="text-[9px] text-slate-400 leading-normal block">Select role below to secure seat</span>
            
            {myApp && myApp.status === 'ACTIVE' ? (
              <span className="w-full text-center py-2 bg-emerald-500 text-white text-xs font-bold font-mono rounded-lg border border-emerald-400 block mt-2 shadow-inner">
                Active Member ✓
              </span>
            ) : myApp && myApp.status === 'RESERVED' ? (
              <span className="w-full text-center py-2 bg-sky-500 text-white text-xs font-bold font-mono rounded-lg border border-sky-400 block mt-2 shadow-inner">
                Seat Reserved
              </span>
            ) : myApp && (myApp.status === 'PAYMENT_SUBMITTED' || myApp.status === 'OWNER_PAYMENT_SUBMITTED') ? (
              <span className="w-full text-center py-2 bg-amber-500 text-white text-xs font-bold font-mono rounded-lg border border-amber-400 block mt-2 shadow-inner animate-pulse">
                Review Pending ⏳
              </span>
            ) : myApp && (myApp.status === 'SELECTED' || myApp.status === 'Approved') ? (
              <button
                onClick={() => {
                  if (onAcceptCollaboration) onAcceptCollaboration(myApp.id);
                }}
                className="w-full text-center py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold font-mono rounded-lg transition-all cursor-pointer block mt-2 shadow-md shadow-emerald-500/20 hover:shadow-emerald-500/30"
              >
                Accept Offer ✓
              </button>
            ) : myApp && myApp.status === 'PENDING' ? (
              <span className="w-full text-center py-2 bg-blue-500 text-white text-xs font-bold font-mono rounded-lg border border-blue-400 block mt-2 shadow-inner">
                Proposal Pending
              </span>
            ) : myApp && myApp.status === 'COMPLETED' ? (
              <span className="w-full text-center py-2 bg-slate-500 text-white text-xs font-bold font-mono rounded-lg border border-slate-400 block mt-2 shadow-inner">
                Completed ✓
              </span>
            ) : (
              isCollaborationLimitReached ? (
                <button
                  disabled
                  className="w-full text-center py-2 bg-slate-200 text-slate-400 text-xs font-bold font-mono rounded-lg cursor-not-allowed block mt-2 border border-slate-300"
                  title="Collaboration limit reached. Upgrade your subscription to continue."
                >
                  Limit Reached
                </button>
              ) : (
                <button
                  onClick={() => {
                    setActiveTab('booking');
                    setTimeout(() => {
                      const el = document.getElementById('premium-booking-section');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  }}
                  className="w-full text-center py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold font-mono rounded-lg transition-colors cursor-pointer block mt-2 shadow-md shadow-purple-500/10"
                >
                  Reserve Position
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="border-b border-slate-200 mb-8 flex overflow-x-auto scrollbar-none gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-bold font-mono border-b-2 whitespace-nowrap transition-all duration-150 cursor-pointer ${
              activeTab === tab.id
                ? 'border-purple-600 text-purple-600 font-extrabold'
                : 'border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm min-h-[300px]">
        {isUnlocked === null ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-purple-600 border-t-transparent animate-spin" />
            <span className="text-xs text-slate-500 font-mono">Verifying authorization...</span>
          </div>
        ) : (activeTab !== 'overview' && !isUnlocked) ? (
          <div id="celeste-lock-screen" className="flex flex-col items-center justify-center py-12 px-6 bg-slate-50/50 rounded-2xl border border-slate-200/85 max-w-xl mx-auto my-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center border border-purple-100 shadow-sm mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="font-display font-extrabold text-slate-900 text-lg tracking-tight text-center">
              Unlock Research Blueprint
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed text-center mt-2 max-w-sm">
              This is a premium research proposal. Unlock to access the full research objectives, curated datasets, project timeline, draft files, peer reviews, and secure your slot to collaborate.
            </p>

            {/* Quota indicator */}
            <div className="mt-5 px-3.5 py-1.5 bg-purple-50/50 border border-purple-100 rounded-xl text-[10px] font-mono font-medium text-purple-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Remaining Unlocks: {unlockLimit === Infinity ? 'Unlimited' : `${Math.max(0, unlockLimit - unlockedCount)} / ${unlockLimit}`} on your {userTier} plan</span>
            </div>

            {/* CTA Button */}
            <button
              onClick={handleUnlockProject}
              disabled={isUnlocking}
              className="mt-5 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-mono font-bold text-xs rounded-xl shadow-md shadow-purple-500/10 hover:shadow-purple-500/20 active:scale-[0.98] transition-all cursor-pointer flex items-center gap-2"
            >
              {isUnlocking ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Unlocking...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Unlock Project</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <>
            {/* BOOKING TAB */}
            {activeTab === 'booking' && (
          <div id="premium-booking-section" className="animate-in fade-in slide-in-from-bottom-4 duration-350">
            {myApp && myApp.status === 'ACTIVE' ? (
              <div className="py-12 text-center max-w-md mx-auto flex flex-col items-center gap-4 animate-in fade-in zoom-in-95 duration-200">
                <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center border border-emerald-100 shadow-inner">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-display font-bold text-lg text-slate-900">You are an Active Member!</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  You have successfully co-funded and claimed your slot in this study. Navigate to the <strong>Discussion Board</strong> to collaborate.
                </p>
              </div>
            ) : myApp && myApp.status === 'RESERVED' ? (
              <div className="py-12 text-center max-w-md mx-auto flex flex-col items-center gap-4 animate-in fade-in zoom-in-95 duration-200">
                <div className="w-16 h-16 bg-sky-50 text-sky-600 rounded-full flex items-center justify-center border border-sky-100 shadow-inner">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-display font-bold text-lg text-slate-900 font-display">Seat Reserved & Confirmed! 🚀</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Your payments have been successfully verified! Please confirm your collaboration start in your <strong>Dashboard</strong> to officially activate the project room.
                </p>
              </div>
            ) : myApp && (myApp.status === 'PAYMENT_SUBMITTED' || myApp.status === 'OWNER_PAYMENT_SUBMITTED') ? (
              <div className="py-12 text-center max-w-md mx-auto flex flex-col items-center gap-4 animate-in fade-in zoom-in-95 duration-200">
                <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center border border-amber-100 shadow-inner animate-pulse">
                  <Clock className="w-8 h-8" />
                </div>
                <h3 className="font-display font-bold text-lg text-slate-900 font-display">Direct Payment Under Review ⏳</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Your  direct payment proof has been submitted and is currently being verified by the Project Lead. Once approved, your slot will be officially reserved.
                </p>
              </div>
            ) : myApp && (myApp.status === 'SELECTED' || myApp.status === 'Approved') ? (
              <div className="py-12 text-center max-w-md mx-auto flex flex-col items-center gap-4 animate-in fade-in zoom-in-95 duration-200">
                <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center border border-purple-100 shadow-inner">
                  <CreditCard className="w-8 h-8" />
                </div>
                <h3 className="font-display font-bold text-lg text-slate-900 font-display">Collaboration Offer Received 🎉</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  You have been selected for this position! Please review any compensation terms directly with the Project Lead and confirm your collaboration.
                </p>
                <button
                  onClick={() => {
                    if (onAcceptCollaboration) onAcceptCollaboration(myApp.id);
                  }}
                  className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-mono font-bold text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" /> Accept Offer
                </button>
              </div>
            ) : myApp && myApp.status === 'PENDING' ? (
              <div className="py-12 text-center max-w-md mx-auto flex flex-col items-center gap-4 animate-in fade-in zoom-in-95 duration-200">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center border border-blue-100 shadow-inner">
                  <Clock className="w-8 h-8" />
                </div>
                <h3 className="font-display font-bold text-lg text-slate-900 font-display">Proposal Under Review 📄</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Your collaboration proposal has been submitted to the Project Lead and is currently under review. Once selected, you will be directed here to lock in your seat.
                </p>
              </div>
            ) : myApp && myApp.status === 'COMPLETED' ? (
              <div className="py-12 text-center max-w-md mx-auto flex flex-col items-center gap-4 animate-in fade-in zoom-in-95 duration-200">
                <div className="w-16 h-16 bg-slate-50 text-slate-600 rounded-full flex items-center justify-center border border-slate-100 shadow-inner">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-display font-bold text-lg text-slate-900">Collaboration Completed ✓</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  This collaboration has been successfully completed. Thank you for your contributions to this study!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Left Side: Slots Grid */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                  <div>
                    <span className="text-[10px] font-bold font-mono text-purple-600 uppercase tracking-widest block mb-1">PREMIUM SEAT BOOKING</span>
                    <h3 className="font-display font-bold text-slate-900 text-xl">Select Your Collaboration Role</h3>
                    <p className="text-xs text-slate-500 leading-relaxed mt-1">
                      Choose one open slot below to support this research initiative. Every role has defined contributions and collaboration terms set directly by the Project Owner.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-5">
                    {slots.map((slot: any) => {
                      const isSelected = selectedSlotId === slot.id;
                      
                      // Check for real applications related to this slot
                      const slotApp = (applications || []).find((a) => a.projectId === project.id && a.slotId === slot.id);
                      
                      let slotStatusLabel = 'OPEN';
                      let slotStatusColorClass = 'bg-emerald-50 text-emerald-700 border-emerald-100';
                      let isSlotLockedForOthers = false;
                      let isSlotReserved = false;

                      if (slotApp) {
                        isSlotLockedForOthers = true;
                        if (slotApp.status === 'ACTIVE' || slotApp.step2Status === 'Paid') {
                          slotStatusLabel = 'RESERVED';
                          slotStatusColorClass = 'bg-indigo-50 text-indigo-700 border-indigo-200 font-bold';
                          isSlotReserved = true;
                        } else if (slotApp.paymentStatus === 'PLATFORM_FEE_PAID' || slotApp.step1Status === 'Paid') {
                          slotStatusLabel = 'PLATFORM_FEE_PAID';
                          slotStatusColorClass = 'bg-purple-50 text-purple-700 border-purple-200 font-bold';
                        } else {
                          slotStatusLabel = 'PAYMENT_PENDING';
                          slotStatusColorClass = 'bg-amber-50 text-amber-700 border-amber-200 font-bold';
                        }
                      }

                      // If the slot is filled/joined/reserved in the database itself
                      const isFilledInDb = slot.status === 'Filled' || slot.status === 'Reserved' || slot.status === 'Joined';
                      if (isFilledInDb) {
                        slotStatusLabel = 'RESERVED';
                        slotStatusColorClass = 'bg-indigo-50 text-indigo-700 border-indigo-200 font-bold';
                        isSlotReserved = true;
                        isSlotLockedForOthers = true;
                      }

                      // Check if the current user is the applicant for this locked slot
                      const isMySlot = slotApp?.applicantId === user?.id;
                      const cannotSelect = isSlotLockedForOthers && !isMySlot;
                      
                      const isFilled = isSlotReserved || cannotSelect;
                      
                      // Derive a nice emoji or symbol based on role title
                      let roleEmoji = '🧠';
                      const titleLower = (slot.title || '').toLowerCase();
                      if (titleLower.includes('data') || titleLower.includes('analyst')) roleEmoji = '📊';
                      if (titleLower.includes('writer') || titleLower.includes('editor') || titleLower.includes('manuscript')) roleEmoji = '✍️';
                      if (titleLower.includes('rust') || titleLower.includes('engineer')) roleEmoji = '⚙️';
                      if (titleLower.includes('bio') || titleLower.includes('peptide')) roleEmoji = '🧬';
                      if (titleLower.includes('security') || titleLower.includes('privacy')) roleEmoji = '🔒';
                      if (titleLower.includes('orbit') || titleLower.includes('dynamics')) roleEmoji = '🚀';

                      return (
                        <div
                          key={slot.id}
                          id={`slot-card-${slot.id}`}
                          onClick={() => {
                            if (!isFilled) {
                              setSelectedSlotId(slot.id);
                            }
                          }}
                          className={`group relative rounded-2xl border p-6 transition-all duration-300 flex flex-col justify-between gap-4 cursor-pointer overflow-hidden ${
                            isFilled
                              ? 'bg-slate-50 border-slate-200/50 opacity-60 cursor-not-allowed'
                              : isSelected
                              ? 'bg-white border-purple-600 shadow-[0_0_25px_rgba(147,51,234,0.12)] ring-1 ring-purple-600'
                              : 'bg-white/60 backdrop-blur-md border-slate-200/80 shadow-sm hover:shadow-md hover:border-purple-300 hover:bg-white/95'
                          }`}
                        >
                          {/* Inner glowing element for selected slot */}
                          {isSelected && (
                            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-purple-500 to-indigo-600" />
                          )}

                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            <div className="flex gap-3.5 items-start">
                              <span className="text-2xl p-2.5 bg-slate-100 rounded-xl group-hover:scale-110 transition-transform duration-200">
                                {roleEmoji}
                              </span>
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h4 className="font-display font-bold text-sm text-slate-800">
                                    {slot.title}
                                  </h4>
                                  <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded border ${slotStatusColorClass}`}>
                                    {slotStatusLabel === 'OPEN' ? `${slot.positions || 1} Position Available` : slotStatusLabel}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed max-w-md">
                                  {slot.description}
                                </p>
                              </div>
                            </div>

                             <div className="text-left sm:text-right flex flex-col justify-between sm:items-end gap-1 flex-shrink-0">
                              <span className="text-[10px] font-bold font-mono text-slate-400 uppercase">
                                {project.compensationType === 'Paid Opportunity' || slot.fee || slot.costAmount || (project.feeStructure && project.feeStructure !== 'Unpaid' && project.feeStructure !== 'Negotiable') ? 'FEE RANGE' : 'COLLABORATION TERMS'}
                              </span>
                              <span className="text-lg font-bold font-mono text-slate-900">
                                {formatCompensation(
                                  {
                                    ...project,
                                    costAmount: slot.fee || slot.costAmount || project.costAmount,
                                    fee: slot.fee || (project as any).fee,
                                    price: slot.price || project.price
                                  },
                                  { showAmount: true }
                                )}
                              </span>
                            </div>
                          </div>

                          <div className="border-t border-slate-100 pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px]">
                            <div className="flex items-center gap-1.5 text-slate-500">
                              <span className="font-bold font-mono text-slate-400">EST. CONTRIBUTION:</span>
                              <span className="text-slate-700 font-semibold">{slot.contribution || '10 hours/week'}</span>
                            </div>

                            {isFilled ? (
                              <span className="text-slate-400 font-bold font-mono uppercase text-[10px]">
                                {slotStatusLabel}
                              </span>
                            ) : (
                              <button
                                type="button"
                                className={`px-4 py-1.5 rounded-xl text-[11px] font-bold font-mono transition-all duration-200 ${
                                  isSelected
                                    ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20'
                                    : 'bg-slate-100 text-slate-700 group-hover:bg-purple-50 group-hover:text-purple-700'
                                }`}
                              >
                                {isSelected ? 'Chosen' : 'Select Role'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Side: Sticky Payment Summary Panel */}
                <div className="lg:col-span-1 lg:sticky lg:top-24 flex flex-col gap-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="border-b border-slate-100 pb-3">
                    <span className="text-[10px] font-bold font-mono text-slate-400 uppercase tracking-widest block mb-0.5">BOOKING SUMMARY</span>
                    <h4 className="font-display font-bold text-sm text-slate-800 leading-tight">
                      {project.title}
                    </h4>
                  </div>

                  {selectedSlot ? (
                    <div className="flex flex-col gap-5">
                      <div className="flex flex-col gap-1.5 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                        <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">Selected Role</span>
                        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                          🧠 {selectedSlot.title}
                        </span>
                      </div>

                      {/* What's Included Section */}
                      <div className="flex flex-col gap-2">
                        <h5 className="text-xs font-bold text-slate-800 tracking-tight">What's Included</h5>
                        <ul className="flex flex-col gap-1.5 text-xs text-slate-600">
                          <li className="flex items-center gap-2">
                            <span className="text-emerald-600 font-bold">✓</span>
                            <span>Direct collaboration access</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <span className="text-emerald-600 font-bold">✓</span>
                            <span>Milestone tracking & deliverables</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <span className="text-emerald-600 font-bold">✓</span>
                            <span>Direct terms between Owner & Collaborator</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <span className="text-emerald-600 font-bold">✓</span>
                            <span>Discovery & messaging platform support</span>
                          </li>
                        </ul>
                      </div>

                      {/* Total terms section */}
                      <div className="flex justify-between items-center border-t border-slate-100 pt-3 mt-1">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
                          {project.compensationType === 'Paid Opportunity' || (project.feeStructure && project.feeStructure !== 'Unpaid' && project.feeStructure !== 'Negotiable') ? 'Fee Range' : 'Terms'}
                        </span>
                        <div className="flex flex-col items-end">
                          <span className="text-sm font-extrabold text-purple-600 font-mono">
                            {formatCompensation(project)}
                          </span>
                        </div>
                      </div>

                      {/* Payment Method Details Visibility */}
                      {(project.compensationType === 'Paid Opportunity' || project.costAmount || project.paymentMethod) && (
                        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-col gap-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-400 font-mono text-[10px] uppercase">PAYMENT DETAILS</span>
                            <span className="font-mono text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded border border-purple-100 uppercase">
                              {project.paymentMethod || 'UPI'}
                            </span>
                          </div>

                          {!user ? (
                            <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-lg text-[11px] text-amber-800 font-sans">
                              Authentication required. Please sign in to view project payment details.
                            </div>
                          ) : (!isOwner && isCollaborationLimitReached) ? (
                            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex flex-col gap-2 font-sans shadow-xs">
                              <div className="text-amber-800 font-extrabold text-xs font-mono flex items-center gap-1.5">
                                <span>⚠️ Subscription limit reached. Upgrade to continue.</span>
                              </div>
                              <p className="text-[11px] text-slate-600 leading-relaxed font-sans">
                                Payment details and collaboration tools are locked because you have reached your <strong>{userTier} Tier</strong> collaboration limit ({activeCollaborationsCount}/{maxCollaborations === Infinity ? 'Unlimited' : maxCollaborations}).
                              </p>
                              {onNavigate && (
                                <button
                                  type="button"
                                  onClick={() => onNavigate('membership')}
                                  className="mt-1 w-full py-2 bg-purple-600 hover:bg-purple-700 text-white font-mono font-bold text-xs rounded-lg shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <span>Upgrade Subscription</span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ) : (isOwner || isSuperAdmin(user) || myApp?.status === 'ACCEPTED' || myApp?.status === 'ACTIVE' || myApp?.status === 'JOINED' || isJoined) ? (
                            (project.sharePaymentDetails === false && !isSuperAdmin(user)) ? (
                              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-mono text-slate-600">
                                🔒 Payment information is kept private by the Project Owner.
                              </div>
                            ) : (
                              <>
                                {(project.paymentMethod === 'UPI' || !project.paymentMethod) && (
                                  <div className="flex flex-col gap-2 pt-1">
                                    <div className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-lg border border-slate-200">
                                      <div className="flex flex-col">
                                        <span className="text-[9px] text-slate-400 font-mono font-bold uppercase">UPI ID</span>
                                        <span className="font-mono font-bold text-slate-800 text-xs">
                                          {project.ownerUpiId || project.paymentHandle || 'researcher@upi'}
                                        </span>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => handleCopyUpi(project.ownerUpiId || project.paymentHandle || 'researcher@upi')}
                                        className="flex items-center gap-1 px-2.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-[10px] font-bold font-mono transition-colors cursor-pointer"
                                      >
                                        {copiedUpi ? (
                                          <>
                                            <Check className="w-3 h-3" />
                                            <span>Copied</span>
                                          </>
                                        ) : (
                                          <>
                                            <Copy className="w-3 h-3" />
                                            <span>Copy UPI ID</span>
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {project.paymentMethod === 'Bank Transfer' && (
                                  <div className="pt-1">
                                    <div className="flex flex-col gap-1 bg-white p-2.5 rounded-lg border border-slate-200 font-mono text-[11px]">
                                      <span className="text-[9px] font-bold text-emerald-600 uppercase">Accepted — Bank Details Revealed</span>
                                      <div><span className="text-slate-400">Bank:</span> <span className="font-bold text-slate-800">{project.ownerBankDetails?.bankName || 'HDFC Bank'}</span></div>
                                      <div><span className="text-slate-400">Account No:</span> <span className="font-bold text-slate-800">{project.ownerBankDetails?.accountNo || '50100234567890'}</span></div>
                                      <div><span className="text-slate-400">IFSC Code:</span> <span className="font-bold text-slate-800">{project.ownerBankDetails?.ifscCode || 'HDFC0001234'}</span></div>
                                    </div>
                                  </div>
                                )}

                                {project.paymentMethod === 'Negotiable' && (
                                  <div className="pt-1">
                                    <p className="text-[11px] text-slate-600 bg-amber-50/70 p-2.5 rounded-lg border border-amber-200/60 font-sans">
                                      Payment details will be shared directly between collaborators.
                                    </p>
                                  </div>
                                )}

                                {project.paymentInstructions && (
                                  <div className="pt-2 border-t border-slate-200/60 flex flex-col gap-1 font-sans">
                                    <span className="text-[9px] text-slate-400 font-mono font-bold uppercase">Payment Instructions</span>
                                    <div className="p-2.5 bg-purple-50/60 border border-purple-100 rounded-lg text-[11px] text-purple-900 leading-relaxed font-sans">
                                      {project.paymentInstructions}
                                    </div>
                                  </div>
                                )}
                              </>
                            )
                          ) : (
                            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-mono text-slate-600">
                              🔒 Payment details (UPI ID, Bank Details) are private & encrypted. They will be revealed once your application is accepted by the Project Owner.
                            </div>
                          )}

                          {/* Mandatory Disclaimer */}
                          <div className="mt-1 pt-2 border-t border-slate-200/60 text-[10px] text-slate-500 leading-relaxed font-sans">
                            <span className="font-bold text-slate-700 block mb-0.5">Disclaimer:</span>
                            "Celesté facilitates collaboration between users and is not responsible for private payment arrangements or disputes arising from them."
                          </div>
                        </div>
                      )}

                      {isCollaborationLimitReached ? (
                        <div className="flex flex-col gap-2 mt-2">
                          <div className="text-amber-800 text-xs font-bold text-center bg-amber-50 border border-amber-200 p-3 rounded-xl font-mono leading-relaxed shadow-sm flex items-center justify-center gap-1.5">
                            <span>⚠️ Subscription limit reached. Upgrade to continue.</span>
                          </div>
                          <button
                            disabled
                            className="w-full text-center py-3 bg-slate-100 text-slate-400 text-xs font-bold font-mono rounded-xl cursor-not-allowed border border-slate-200 mt-1"
                          >
                            Reserve Position (Disabled)
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            if (onApplyForSlot) {
                              onApplyForSlot(project.id, selectedSlot.id);
                            }
                          }}
                          className="w-full text-center py-3 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold font-mono rounded-xl transition-all shadow-md shadow-purple-500/10 hover:shadow-purple-500/20 active:scale-[0.98] cursor-pointer mt-2"
                        >
                          Reserve Position
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="py-8 text-center flex flex-col items-center gap-3">
                      <div className="w-10 h-10 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center border border-slate-100">
                        <HelpCircle className="w-5 h-5" />
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed max-w-[200px] mx-auto font-mono">
                        Select a collaboration role from the left to compute invoice summary.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 flex flex-col gap-6">
              <div>
                <h3 className="font-display font-bold text-slate-800 text-base mb-2">Research Objectives & Abstract</h3>
                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                  {project.description}
                </p>
              </div>

              <div>
                <h3 className="font-display font-bold text-slate-800 text-base mb-3">Key Project Deliverables</h3>
                <div className="grid grid-cols-1 gap-2.5">
                  {isUnlocked ? (
                    (project.objectives || []).map((obj, idx) => (
                      <div key={idx} className="flex gap-2.5 items-start p-3 bg-slate-50 rounded-xl border border-slate-100 animate-in fade-in slide-in-from-bottom-2 duration-200">
                        <span className="text-[10px] font-bold font-mono bg-purple-50 text-purple-600 border border-purple-100 rounded px-1.5 py-0.5 flex-shrink-0">
                          {idx + 1}
                        </span>
                        <p className="text-xs text-slate-700 leading-snug">{obj}</p>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 bg-slate-50/50 border border-slate-200/60 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-2 text-slate-500">
                        <Lock className="w-3.5 h-3.5 text-purple-500 animate-pulse" />
                        <span className="text-xs font-medium font-sans">Project objectives are locked</span>
                      </div>
                      <button 
                        onClick={handleUnlockProject}
                        className="px-3 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 font-mono font-bold text-[10px] rounded border border-purple-200 uppercase cursor-pointer transition-colors"
                      >
                        Unlock to view
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-6">
              {/* Publisher Intended */}
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col gap-3">
                <div className="flex items-center gap-2 text-slate-800">
                  <BookOpen className="w-4 h-4 text-purple-500" />
                  <span className="font-display font-bold text-xs">Expected Publisher Goal</span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-slate-200/60 shadow-sm flex items-center justify-between">
                  {isUnlocked ? (
                    <div>
                      <span className="text-xs font-bold text-slate-800 leading-snug block">{project.publicationGoal}</span>
                      <span className="text-[10px] text-slate-400 font-mono mt-1 block">PEER-REVIEW STATUS</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-slate-400 py-1 font-mono text-[11px]">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Private Intention</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Skills required */}
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                <h4 className="font-display font-bold text-xs text-slate-800 mb-3">Skill Prerequisites</h4>
                <div className="flex flex-wrap gap-2">
                  {project.requiredSkills.map((sk, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 bg-white border border-slate-200 text-slate-700 text-[10px] font-bold font-mono rounded-lg"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              {/* Verified Owner Details */}
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col gap-3">
                <h4 className="font-display font-bold text-xs text-slate-800">Project Lead</h4>
                <div className="flex items-center gap-3">
                  <img
                    src={project.ownerAvatar}
                    alt={project.ownerName}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex flex-col leading-none">
                    <span className="font-bold text-xs text-slate-800 flex items-center gap-1">
                      {project.ownerName}
                      {project.isOwnerVerified && <CheckCircle2 className="w-3.5 h-3.5 text-purple-500" />}
                    </span>
                    <span className="text-[10px] text-slate-400 mt-1">Platform Certified Investigator</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TIMELINE TAB */}
        {activeTab === 'timeline' && (
          <div className="max-w-2xl flex flex-col">
            <h3 className="font-display font-bold text-slate-800 text-base mb-1">Development Phase Matrix</h3>
            <p className="text-xs text-slate-500 mb-6">Interactive workflow tracker. Milestones are marked complete by consensus voting.</p>
            
            <div className="relative pl-6 border-l-2 border-slate-100 flex flex-col gap-8">
              {project.timeline.map((mile, idx) => {
                const isCompleted = mile.status === 'Completed';
                const isInProgress = mile.status === 'In Progress';
                return (
                  <div key={idx} className="relative">
                    {/* Node Dot */}
                    <div className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 bg-white flex items-center justify-center ${
                      isCompleted ? 'border-emerald-500' :
                      isInProgress ? 'border-purple-500 animate-pulse' :
                      'border-slate-300'
                    }`}>
                      {isCompleted && <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                      {isInProgress && <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />}
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                          {mile.phase} ({mile.duration})
                        </span>
                        <span className={`text-[9px] font-bold font-mono px-1.5 py-0.2 rounded border ${
                          isCompleted ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                          isInProgress ? 'bg-purple-50 text-purple-600 border-purple-100' :
                          'bg-slate-50 text-slate-400 border-slate-200'
                        }`}>
                          {mile.status}
                        </span>
                      </div>
                      <h4 className="font-display font-bold text-sm text-slate-800">{mile.title}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed mt-0.5">{mile.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* COLLABORATORS TAB */}
        {activeTab === 'collaborators' && (
          <div>
            <h3 className="font-display font-bold text-slate-800 text-base mb-1">Active Research Team</h3>
            <p className="text-xs text-slate-500 mb-6">Every active slot holder is verified and contributes to peer revisions.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-start gap-4">
                <img
                  src={project.ownerAvatar}
                  alt={project.ownerName}
                  className="w-11 h-11 rounded-full object-cover border border-slate-200"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-col gap-1">
                  <span className="font-bold text-xs text-slate-800 flex items-center gap-1">
                    {project.ownerName}
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-500" />
                  </span>
                  <span className="text-[10px] text-purple-600 font-semibold font-mono">PROJECT LEAD</span>
                  <span className="text-[10px] text-slate-500">Institut d\'Astrophysique Spatiale</span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-start gap-4">
                <img
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100"
                  alt="Sarah Jenkins"
                  className="w-11 h-11 rounded-full object-cover border border-slate-200"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-col gap-1">
                  <span className="font-bold text-xs text-slate-800 flex items-center gap-1">
                    Dr. Sarah Jenkins
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-500" />
                  </span>
                  <span className="text-[10px] text-indigo-600 font-semibold font-mono">RESEARCH COLLABORATOR</span>
                  <span className="text-[10px] text-slate-500">Oxford Quantum Systems</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* DISCUSSION TAB */}
        {activeTab === 'discussion' && (
          <div className="flex flex-col gap-6 max-w-2xl">
            <div>
              <h3 className="font-display font-bold text-slate-800 text-base mb-1 font-display">Project Coordination Forum</h3>
              <p className="text-xs text-slate-500">Direct coordinate node. Use this panel to discuss model metrics and schedule meetings.</p>
            </div>

            {/* Input message */}
            {user && (isJoined || user.role === 'Researcher' || user.role === 'Admin') ? (
              <form onSubmit={handlePostMessage} className="flex gap-2 items-start bg-slate-50 p-3 rounded-2xl border border-slate-100 shadow-inner">
                <img
                  src={getAvatarUrl(user.avatar)}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border border-slate-200 mt-1"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 flex flex-col gap-2">
                  <textarea
                    rows={2}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Contribute to study discussions, suggest code parameters..."
                    className="w-full bg-white px-3 py-2 text-xs text-slate-800 placeholder-slate-400 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-all duration-150 resize-none"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-mono">Discussing as: **{user.name}**</span>
                    <button
                      type="submit"
                      disabled={!newMessage.trim()}
                      className="px-4 py-1.5 bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold font-mono rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Post</span>
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-center">
                <span className="text-xs text-slate-500 font-mono">
                  {!user ? "⚠️ Please sign in to join this study and contribute to discussions." : "⚠️ Join this research study to post in the coordination board."}
                </span>
              </div>
            )}

            {/* Discussion history */}
            <div className="flex flex-col gap-4">
              {discussions.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                  <div className="p-3 bg-white rounded-full shadow-sm text-slate-400 mb-2">
                    <MessageSquare className="w-5 h-5 text-slate-400" />
                  </div>
                  <span className="text-xs font-bold text-slate-700">No discussions yet</span>
                  <p className="text-[10px] text-slate-400 mt-1 max-w-[280px]">
                    Be the first to initiate collaboration, ask questions, or propose code parameters for this study.
                  </p>
                </div>
              ) : (
                discussions.map((disc) => (
                  <div key={disc.id} className="p-4 bg-white border border-slate-100 shadow-sm rounded-2xl flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img
                          src={disc.authorAvatar}
                          alt={disc.authorName}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex flex-col leading-none">
                          <span className="font-bold text-xs text-slate-800">{disc.authorName}</span>
                          <span className="text-[10px] text-slate-400 mt-1 font-mono">{disc.authorRole}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] text-slate-400 font-mono">{disc.timestamp}</span>
                        {(user && (user.role === 'Admin' || user.name === disc.authorName || project.ownerId === user.id)) && (
                          <button
                            onClick={() => handleDeleteDiscussion(disc.id)}
                            className="p-1 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete Post"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line pl-11">
                      {disc.content}
                    </p>

                    {/* Replies if any */}
                    {disc.replies && disc.replies.map((rep) => (
                      <div key={rep.id} className="ml-11 mt-2 p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <img
                              src={rep.authorAvatar}
                              alt={rep.authorName}
                              className="w-6 h-6 rounded-full object-cover border border-slate-200"
                              referrerPolicy="no-referrer"
                            />
                            <span className="font-bold text-xs text-slate-800">{rep.authorName}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono">{rep.timestamp}</span>
                        </div>
                        <p className="text-xs text-slate-600 leading-normal">
                          {rep.content}
                        </p>
                      </div>
                    ))}
                  </div>
                ))
              )}
            </div>
          </div>
        )}


          </>
        )}
      </div>

      {/* UPGRADE MODAL */}
      {showUpgradeModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-sm w-full shadow-xl animate-in zoom-in-95 duration-200 flex flex-col gap-4">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center border border-purple-100 shadow-sm self-center">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div className="text-center">
              <h4 className="font-display font-extrabold text-slate-900 text-base">Quota Limit Reached</h4>
              <p className="text-xs text-slate-500 leading-relaxed mt-2">
                {userTier.toLowerCase() === 'explorer' ? (
                  "You've used all 5 project unlocks included in Explorer this month."
                ) : (
                  <>You have reached your <strong>{userTier} plan</strong> project unlock limit of <strong>{unlockLimit}</strong> unlocks per billing cycle. Upgrade your tier to get access to more premium research papers and proposals.</>
                )}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl flex flex-col gap-1.5 font-mono text-[10px]">
              <div className="flex justify-between items-center text-slate-700">
                <span>Current Unlock Quota:</span>
                <span className="font-bold">{unlockLimit === Infinity ? 'Unlimited' : `${unlockLimit} projects`}</span>
              </div>
              <div className="flex justify-between items-center text-purple-700">
                <span>Scholar Tier Quota:</span>
                <span className="font-bold">20 projects</span>
              </div>
              <div className="flex justify-between items-center text-indigo-700">
                <span>Plus Tier Quota:</span>
                <span className="font-bold">100 projects</span>
              </div>
            </div>

            <div className="flex gap-2.5 mt-2">
              <button
                type="button"
                onClick={() => setShowUpgradeModal(false)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-mono font-bold text-xs rounded-xl transition-all cursor-pointer border border-slate-200"
              >
                Maybe Later
              </button>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => {
                    setShowUpgradeModal(false);
                    onNavigate('membership');
                  }}
                  className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 text-white font-mono font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md shadow-purple-500/10"
                >
                  {userTier.toLowerCase() === 'explorer' ? 'View Plans' : 'Upgrade Now'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
