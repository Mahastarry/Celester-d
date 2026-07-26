/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Search, SlidersHorizontal, ChevronDown, Check, User, Link as LinkIcon, 
  FileText, ShieldCheck, CreditCard, Sparkles, AlertCircle, FileSpreadsheet, Download, X, Star, Calendar, Clock, DollarSign, CheckCircle2, RefreshCw,
  Bookmark, BookOpen, Award, Book, Eye, MessageSquare, Info, Lock
} from 'lucide-react';
import { ResearchProject, UserProfile, ProjectApplication, PaymentTransaction, getAvatarUrl, formatCompensation, isSuperAdmin } from '../types';
import { useToast } from './Toast';
import { db, collection, query, where, getDocs } from '../lib/firebase';

interface ExploreViewProps {
  projects: ResearchProject[];
  user: UserProfile | null;
  onApplyToProject: (application: Omit<ProjectApplication, 'id' | 'appliedAt'>) => void;
  joinedProjectIds: string[];
  onOpenDetail: (project: ResearchProject) => void;
  onUpdateProfile?: (updatedFields: Partial<UserProfile>) => void;
  onUpdateProject?: (project: ResearchProject) => void;
  onNavigate?: (view: string) => void;
}

export default function ExploreView({
  projects,
  user,
  onApplyToProject,
  joinedProjectIds,
  onOpenDetail,
  onUpdateProfile,
  onUpdateProject,
  onNavigate,
}: ExploreViewProps) {
  const toast = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedContentType, setSelectedContentType] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [compensationFilter, setCompensationFilter] = useState<string>('All');

  // Subscription, lock and upgrade states
  const [unlockedProjectIds, setUnlockedProjectIds] = useState<string[]>([]);
  const [unlockedCount, setUnlockedCount] = useState<number>(0);
  const [isUnlocking, setIsUnlocking] = useState<Record<string, boolean>>({});
  const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);

  const getUnlockLimitForTier = (tierStr: string | undefined) => {
    if (user && isSuperAdmin(user)) return Infinity;
    const tier = (tierStr || 'Explorer').toLowerCase();
    if (tier === 'scholar') return 20;
    if (tier === 'plus') return 100;
    if (tier === 'luminary') return Infinity;
    return 5; // Default Explorer limit
  };

  const userTier = user?.subscriptionTier || user?.membershipType || user?.membership || 'Explorer';
  const unlockLimit = getUnlockLimitForTier(userTier);

  // Sync / load unlocks from firestore
  useEffect(() => {
    if (!user || !user.id) {
      setUnlockedProjectIds([]);
      setUnlockedCount(0);
      return;
    }

    async function loadUnlocks() {
      try {
        const unlocksSnapshot = await getDocs(query(collection(db, 'project_unlocks'), where('userId', '==', user.id)));
        const ids = unlocksSnapshot.docs.map(doc => doc.data().projectId);
        setUnlockedProjectIds(ids);
        setUnlockedCount(unlocksSnapshot.size);
      } catch (err) {
        console.warn("Failed to load project unlocks:", err);
      }
    }

    loadUnlocks();
  }, [user, projects]);

  const handleUnlockProject = async (projectId: string) => {
    if (!user) {
      toast.info("Please sign in to unlock research projects.");
      return;
    }
    setIsUnlocking(prev => ({ ...prev, [projectId]: true }));
    try {
      const res = await fetch('/api/projects/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, userId: user.id })
      });
      if (res.ok) {
        toast.success('Project unlocked successfully! Full materials are now accessible.');
        setUnlockedProjectIds(prev => [...prev, projectId]);
        setUnlockedCount(prev => prev + 1);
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
      setIsUnlocking(prev => ({ ...prev, [projectId]: false }));
    }
  };

  const isProjectUnlocked = (proj: ResearchProject) => {
    if (!user) return false;
    if (proj.ownerId === user.id) return true;
    if (isSuperAdmin(user)) return true;
    return unlockedProjectIds.includes(proj.id);
  };

  const handleToggleBookmark = async (projectId: string) => {
    if (!user || !user.id || !onUpdateProfile) {
      toast.info("Please sign in to save research proposals.");
      return;
    }
    const currentSaved = user.savedProjects || [];
    const isBookmarked = currentSaved.includes(projectId);
    const updatedSaved = isBookmarked
      ? currentSaved.filter((id) => id !== projectId)
      : [...currentSaved, projectId];
    
    await onUpdateProfile({
      savedProjects: updatedSaved,
    });

    if (onUpdateProject) {
      const proj = projects.find(p => p.id === projectId);
      if (proj) {
        const currentCount = proj.bookmarkCount || 0;
        const updatedProj = {
          ...proj,
          bookmarkCount: isBookmarked ? Math.max(0, currentCount - 1) : currentCount + 1
        };
        await onUpdateProject(updatedProj);
      }
    }
  };

  // Multi-step joining flow states
  const [joiningProject, setJoiningProject] = useState<ResearchProject | null>(null);
  const [joinStep, setJoinStep] = useState<1 | 2 | 3 | 4>(1); // 1: Profile, 2: Terms/Ethics, 3: Razorpay, 4: Receipt/Invoice

  // Step 1: User Profile input
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileOrcid, setProfileOrcid] = useState(user?.orcid || '0000-0002-1825-0097');
  const [profileLinkedin, setProfileLinkedin] = useState(user?.linkedin || 'linkedin.com/in/scholar');
  const [proposalBrief, setProposalBrief] = useState('');
  const [fitReason, setFitReason] = useState('');

  // Keep state in sync if user prop updates dynamically
  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfileOrcid(user.orcid || '0000-0002-1825-0097');
      setProfileLinkedin(user.linkedin || 'linkedin.com/in/scholar');
    }
  }, [user]);

  // Step 2: Terms checks
  const [acceptedEthics, setAcceptedEthics] = useState(false);
  const [acceptedCollaboration, setAcceptedCollaboration] = useState(false);

  // Step 3: Razorpay simulator
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Credit Card' | 'Debit Card' | 'Net Banking' | 'Wallet'>('UPI');
  const [upiId, setUpiId] = useState('scholar@okaxis');
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [cardCvv, setCardCvv] = useState('123');
  const [isPaying, setIsPaying] = useState(false);

  // Step 4: Receipt/Invoice parameters
  const [generatedInvoice, setGeneratedInvoice] = useState<{
    invoiceNo: string;
    date: string;
    txHash: string;
    subtotal: number;
    gst: number;
    total: number;
    platformFee: number;
    piShare: number;
  } | null>(null);

  // Filter & Sort Logic
  const categories = [
    'All',
    'Artificial Intelligence',
    'Machine Learning',
    'Healthcare',
    'Computer Vision',
    'Cybersecurity',
    'Blockchain',
    'Quantum Computing',
    'Robotics',
    'Biotechnology',
    'Physics',
    'Mathematics',
  ];

  const getContentTypeBadge = (type?: string) => {
    const defaultStyle = "bg-slate-50 text-slate-600 border-slate-200/60";
    if (!type) return { label: "Paper", icon: FileText, style: defaultStyle };
    switch (type) {
      case 'Research Papers':
        return { label: 'Paper', icon: FileText, style: 'bg-blue-50/50 text-blue-600 border-blue-100' };
      case 'Books':
        return { label: 'Book', icon: BookOpen, style: 'bg-amber-50/50 text-amber-700 border-amber-100' };
      case 'Patents':
        return { label: 'Patent', icon: ShieldCheck, style: 'bg-emerald-50/50 text-emerald-700 border-emerald-100' };
      case 'Conference Papers':
        return { label: 'Conference', icon: Award, style: 'bg-rose-50/50 text-rose-700 border-rose-100' };
      case 'Journals':
        return { label: 'Journal', icon: Book, style: 'bg-purple-50/50 text-purple-700 border-purple-100' };
      default:
        return { label: type, icon: FileText, style: defaultStyle };
    }
  };

  const filteredProjects = projects
    .filter((p) => p.status !== 'DELETED')
    .filter((p) => {
      // Respect admin approval unless owner
      const status = p.adminStatus || 'Approved';
      
      // If project is pending or rejected, only show to the owner
      if (status !== 'Approved' && p.ownerId !== user?.id) {
        return false;
      }

      const matchesSearch = (p.title || '').toLowerCase().includes((searchQuery || '').toLowerCase()) || 
                            (p.description || '').toLowerCase().includes((searchQuery || '').toLowerCase());
      const matchesCategory = selectedCategory === 'All' || p.researchArea === selectedCategory;
      
      const activeType = selectedContentType === 'All' ? null : selectedContentType;
      const matchesContentType = !activeType || p.contentType === activeType;

      return matchesSearch && matchesCategory && matchesContentType;
    })
    .sort((a, b) => {
      if (sortBy === 'views') {
        return (b.viewsCount || 0) - (a.viewsCount || 0);
      }
      if (sortBy === 'bookmarks') {
        return (b.bookmarkCount || 0) - (a.bookmarkCount || 0);
      }
      if (sortBy === 'applied') {
        return (b.applicationsCount || 0) - (a.applicationsCount || 0);
      }
      if (sortBy === 'discussed') {
        return (b.discussionsCount || 0) - (a.discussionsCount || 0);
      }
      if (sortBy === 'rating') {
        return (b.rating || 0) - (a.rating || 0);
      }
      
      // newest (Most Recent)
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      if (dateA && dateB) return dateB - dateA;
      return b.id.localeCompare(a.id);
    });

  const handleStartJoin = (proj: ResearchProject) => {
    setJoiningProject(proj);
    setJoinStep(1);
    setProposalBrief(`Proposal to collaborate on ${proj.title}. I am highly interested in contributing my scientific computing skills to validation phases.`);
    setFitReason('');
  };

  const handleProceedToTerms = () => {
    setJoinStep(2);
  };

  const handleProceedToPayment = async () => {
    if (!joiningProject) return;

    onApplyToProject({
      projectId: joiningProject.id || '',
      projectTitle: joiningProject.title || '',
      applicantId: user?.id || '',
      applicantName: profileName || user?.name || 'Guest User',
      applicantAvatar: getAvatarUrl(user?.avatar),
      applicantEmail: user?.email || '',
      orcid: profileOrcid || user?.orcid || '',
      linkedin: profileLinkedin || user?.linkedin || '',
      proposalBrief: proposalBrief || '',
      fitReason: fitReason || '',
      resumeUrl: 'None',
      status: 'Pending',
      paymentStatus: 'Unpaid',
    });

    if (onUpdateProject) {
      const currentCount = joiningProject.applicationsCount || 0;
      const updatedProj = {
        ...joiningProject,
        applicationsCount: currentCount + 1
      };
      await onUpdateProject(updatedProj);
    }

    setJoinStep(3);
  };

  const handleCloseJoinModal = () => {
    setJoiningProject(null);
    setJoinStep(1);
    setAcceptedEthics(false);
    setAcceptedCollaboration(false);
    setGeneratedInvoice(null);
    setFitReason('');
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedContentType('All');
    setSortBy('newest');
  };

  const renderProjectRow = (proj: ResearchProject) => {
    const isOwner = proj.ownerId === user?.id;
    const isJoined = joinedProjectIds.includes(proj.id);
    const isBookmarked = (user?.savedProjects || []).includes(proj.id);
    const isUnlocked = isProjectUnlocked(proj);
    const badge = getContentTypeBadge(proj.contentType);
    const BadgeIcon = badge.icon;

    return (
      <div
        key={proj.id}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col gap-5 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all duration-200 group"
      >
        {/* Top Row: Category Field + View / Unlock Button */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-bold font-mono px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg border border-slate-200/60 uppercase flex items-center gap-1.5 shadow-3xs">
              {isUnlocked ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-purple-600" />
              )}
              <span>
                {isUnlocked ? '✓' : '🔒'} {proj.researchArea}
              </span>
            </span>

            <span className={`text-[9px] font-bold font-mono px-2 py-1 rounded-lg border flex items-center gap-1 ${badge.style}`}>
              <BadgeIcon className="w-3 h-3" />
              <span>{badge.label.toUpperCase()}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Bookmark button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleToggleBookmark(proj.id);
              }}
              className={`p-2 rounded-xl border shadow-3xs transition-all duration-200 cursor-pointer flex items-center justify-center ${
                isBookmarked
                  ? 'bg-purple-600 border-purple-500 text-white hover:bg-purple-700'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-purple-600 hover:border-purple-200 hover:bg-slate-50'
              }`}
              title={isBookmarked ? 'Remove Bookmark' : 'Save Proposal'}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>

            {/* Action Buttons: View Project or Unlock Project */}
            {isOwner ? (
              <span className="px-3.5 py-1.5 bg-slate-100 text-slate-500 text-[10px] font-bold font-mono rounded-xl border border-slate-200">
                Your Proposal
              </span>
            ) : isJoined ? (
              <button
                onClick={() => onOpenDetail(proj)}
                className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold font-mono rounded-xl border border-emerald-100 flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Check className="w-3 h-3" /> Member
              </button>
            ) : isUnlocked ? (
              <button
                onClick={() => onOpenDetail(proj)}
                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold font-mono rounded-xl cursor-pointer transition-all shadow-2xs"
              >
                View Project
              </button>
            ) : (
              <button
                onClick={() => handleUnlockProject(proj.id)}
                disabled={isUnlocking[proj.id]}
                className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white text-[10px] font-bold font-mono rounded-xl cursor-pointer shadow-xs transition-all flex items-center gap-1"
              >
                {isUnlocking[proj.id] ? (
                  <>
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Unlocking...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3" />
                    <span>Unlock Project</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Labels on left, values on right details grid */}
        <div className="flex flex-col gap-3.5">
          {/* Project Title */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-y-1 gap-x-4 items-start">
            <span className="md:col-span-3 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider pt-0.5">Project</span>
            <h3 
              onClick={() => onOpenDetail(proj)}
              className="md:col-span-9 font-display font-extrabold text-slate-900 hover:text-purple-600 text-sm leading-snug cursor-pointer transition-colors"
            >
              {proj.title}
            </h3>
          </div>

          {/* Lead Investigator */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-y-1 gap-x-4 items-center">
            <span className="md:col-span-3 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Investigator</span>
            <div className="md:col-span-9 flex items-center gap-2 text-xs text-slate-700">
              <div className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-extrabold flex items-center justify-center border border-purple-200/80">
                {proj.ownerName ? proj.ownerName.charAt(0).toUpperCase() : 'U'}
              </div>
              <span className="font-semibold text-slate-800 flex items-center gap-1">
                {proj.ownerName}
                {proj.isOwnerVerified && <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 fill-purple-50" />}
              </span>
            </div>
          </div>

          {/* Opportunity */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-y-1 gap-x-4 items-center">
            <span className="md:col-span-3 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
              {proj.compensationType === 'Paid Opportunity' || (proj.feeStructure && proj.feeStructure !== 'Unpaid' && proj.feeStructure !== 'Negotiable') ? 'Fee Range' : 'Opportunity'}
            </span>
            <span className="md:col-span-9 text-xs font-semibold text-slate-800">
              {formatCompensation(proj)}
            </span>
          </div>

          {/* Description */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-y-1 gap-x-4 items-start">
            <span className="md:col-span-3 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider pt-0.5">Description</span>
            <div className="md:col-span-9">
              <p className="text-xs text-slate-600 leading-relaxed inline">
                {proj.description && proj.description.length > 220 ? `${proj.description.slice(0, 220)}...` : proj.description}
              </p>
              <button 
                onClick={() => onOpenDetail(proj)}
                className="text-xs font-semibold text-purple-600 hover:text-purple-700 ml-1.5 focus:outline-none transition-colors"
              >
                Read more
              </button>
            </div>
          </div>

          {/* Posted Date */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-y-1 gap-x-4 items-center">
            <span className="md:col-span-3 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Posted</span>
            <span className="md:col-span-9 text-xs text-slate-700 font-sans">
              {proj.createdAt ? new Date(proj.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Unknown Date'}
            </span>
          </div>

          {/* Duration */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-y-1 gap-x-4 items-center">
            <span className="md:col-span-3 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Duration</span>
            <span className="md:col-span-9 text-xs text-slate-700 font-medium flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{proj.duration || 'Flexible'}</span>
            </span>
          </div>

          {/* Expertise */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-y-1 gap-x-4 items-center">
            <span className="md:col-span-3 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Expertise</span>
            <div className="md:col-span-9 flex flex-wrap gap-1.5">
              {proj.requiredSkills && proj.requiredSkills.length > 0 ? (
                proj.requiredSkills.map((skill, idx) => (
                  <span key={idx} className="text-[10px] font-semibold px-2 py-0.5 bg-slate-100 text-slate-700 rounded border border-slate-200/60 font-mono">
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-[10px] text-slate-400 font-mono italic">No specific skills listed</span>
              )}
            </div>
          </div>

          {/* Impact Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-y-1 gap-x-4 items-center pt-2 border-t border-slate-100">
            <span className="md:col-span-3 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Impact Matrix</span>
            <div className="md:col-span-9 flex flex-wrap gap-4 text-[11px] font-mono text-slate-500">
              <div className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-slate-400" />
                <span>{proj.viewsCount || 0} views</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-slate-400" />
                <span>{proj.bookmarkCount || 0} bookmarks</span>
              </div>
              <div className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                <span>{proj.applicationsCount || 0} applied</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                <span>{proj.discussionsCount || 0} discussions</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const steps = [
    {
      num: 1,
      title: 'Discover',
      desc: 'Browse research opportunities matching your interests and expertise.'
    },
    {
      num: 2,
      title: 'Unlock',
      desc: 'Unlock the full details of opportunities you genuinely want to explore.'
    },
    {
      num: 3,
      title: 'Apply',
      desc: 'Reserve a position / apply to join the collaboration.'
    },
    {
      num: 4,
      title: 'Connect',
      desc: 'If accepted, communicate with the project owner through Celesté.'
    },
    {
      num: 5,
      title: 'Collaborate',
      desc: 'Work together and build meaningful research.'
    }
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        
        {/* TOP SEARCH & FILTER AREA */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 flex flex-col gap-5 shadow-2xs" style={{ backgroundColor: '#faf5f5' }}>
          <div className="flex flex-col gap-1">
            <h1 className="font-display font-extrabold text-2xl tracking-tight text-slate-900">
              Explore Research Opportunities
            </h1>
            <p className="text-xs text-slate-500">
              Discover projects, researchers and opportunities aligned with your expertise.
            </p>
          </div>

          {/* Large Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects, fields, skills or keywords..."
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-all shadow-3xs"
            />
          </div>

          {/* Filters Row */}
          <div className="flex flex-wrap gap-3 items-center justify-between pt-3 border-t border-slate-100">
            <div className="flex flex-wrap gap-2.5 items-center">
              
              {/* Research Field / Category Dropdown */}
              <div className="relative">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="appearance-none pl-3.5 pr-8 py-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 hover:border-slate-300 focus:outline-none focus:ring-1 focus:ring-purple-500 shadow-3xs transition-all cursor-pointer"
                >
                  <option value="All">Research Field</option>
                  {categories.filter(c => c !== 'All').map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              </div>

              {/* Content Type / Scholarly Classification Dropdown */}
              <div className="relative">
                <select
                  value={selectedContentType}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedContentType(val);
                    if (val === 'Books') setSortBy('books');
                    else if (val === 'Patents') setSortBy('patents');
                    else if (val === 'Conference Papers') setSortBy('conferences');
                    else if (val === 'Journals') setSortBy('journals');
                    else if (sortBy === 'books' || sortBy === 'patents' || sortBy === 'conferences' || sortBy === 'journals') setSortBy('newest');
                  }}
                  className="appearance-none pl-3.5 pr-8 py-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 hover:border-slate-300 focus:outline-none focus:ring-1 focus:ring-purple-500 shadow-3xs transition-all cursor-pointer"
                >
                  <option value="All">Content Type</option>
                  <option value="Research Papers">Research Papers</option>
                  <option value="Books">Books</option>
                  <option value="Patents">Patents</option>
                  <option value="Conference Papers">Conference Papers</option>
                  <option value="Journals">Journals</option>
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              </div>

              {/* Sort Order Dropdown */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSortBy(val);
                    if (val === 'books') setSelectedContentType('Books');
                    else if (val === 'patents') setSelectedContentType('Patents');
                    else if (val === 'conferences') setSelectedContentType('Conference Papers');
                    else if (val === 'journals') setSelectedContentType('Journals');
                  }}
                  className="appearance-none pl-3.5 pr-8 py-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 hover:border-slate-300 focus:outline-none focus:ring-1 focus:ring-purple-500 shadow-3xs transition-all cursor-pointer"
                >
                  <option value="newest">Sort: Most Recent</option>
                  <option value="views">Sort: Most Viewed</option>
                  <option value="bookmarks">Sort: Most Bookmarked</option>
                  <option value="applied">Sort: Most Applied</option>
                  <option value="discussed">Sort: Most Discussed</option>
                  <option value="rating">Sort: Highest Rated</option>
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              </div>

              {/* Clear filters */}
              {(searchQuery || selectedCategory !== 'All' || selectedContentType !== 'All' || sortBy !== 'newest') && (
                <button
                  onClick={handleClearFilters}
                  className="px-3 py-1.5 text-slate-500 hover:text-rose-600 text-xs font-bold font-mono rounded-lg hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-all cursor-pointer flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear filters</span>
                </button>
              )}
            </div>

            <span className="text-[10px] bg-slate-50 border border-slate-200 text-slate-500 font-mono font-bold px-2.5 py-1 rounded-lg">
              {filteredProjects.length} STUDY{filteredProjects.length === 1 ? '' : 'S'} AVAILABLE
            </span>
          </div>
        </div>

        {/* Informational Payment Notice Banner */}
        <div 
          className="border border-purple-150 rounded-2xl p-5 flex items-start gap-4 shadow-3xs bg-purple-50/20"
        >
          <div className="p-2 rounded-xl text-purple-700 flex-shrink-0 mt-0.5 bg-purple-100/50 border border-purple-200/40">
            <Info className="w-4 h-4 text-purple-700" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 mb-0.5">Project Placement Notice</h4>
            <p className="text-[11px] text-slate-600 leading-relaxed font-normal">
              Please complete payment only after receiving confirmation that your application has been accepted. Payments made before approval do not guarantee placement on a project.
            </p>
          </div>
        </div>

        {/* SPLIT COLUMN LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Scrollable project marketplace listings */}
          <div className="lg:col-span-9 flex flex-col gap-6">
            {filteredProjects.length === 0 ? (
              <div className="py-24 text-center text-xs text-slate-400 font-mono bg-white rounded-2xl border border-slate-200/80 p-8 shadow-3xs">
                No research projects or proposals found matching the selected parameters.
              </div>
            ) : (
              filteredProjects.map((proj) => renderProjectRow(proj))
            )}
          </div>

          {/* RIGHT COLUMN: Sticky "How Celesté Works" journey */}
          <div className="lg:col-span-3 lg:sticky lg:top-6 flex flex-col gap-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs flex flex-col gap-5">
              <div>
                <h3 className="font-display font-extrabold text-slate-900 text-sm tracking-tight">
                  Your path to collaboration
                </h3>
                <p className="text-[10.5px] text-slate-500 leading-relaxed mt-1">
                  A modern scholarly framework designed for global academic partnerships and verifications.
                </p>
              </div>

              <div className="relative pl-6 flex flex-col gap-5.5">
                {/* Connecting Line */}
                <div className="absolute left-2.5 top-2.5 bottom-2.5 w-0.5 bg-slate-100" />

                {steps.map((step, idx) => (
                  <div key={idx} className="relative group/step">
                    {/* Circle step number */}
                    <div className="absolute -left-[21px] top-0.5 w-5 h-5 rounded-full bg-white border-2 border-slate-200 text-slate-400 group-hover/step:border-purple-600 group-hover/step:text-purple-600 flex items-center justify-center text-[10px] font-bold font-mono transition-colors shadow-3xs">
                      {step.num}
                    </div>
                    
                    <div className="flex flex-col gap-0.5 pl-0.5">
                      <h4 className="text-xs font-bold text-slate-800 group-hover/step:text-purple-700 transition-colors">
                        {step.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 leading-normal">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* ==================== MULTI-STEP JOINING FLOW MODAL ==================== */}
      {joiningProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-purple-50 text-purple-600 rounded-lg border border-purple-100">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-slate-900">Join {joiningProject.title}</h3>
                  <p className="text-[10px] text-slate-500 font-mono">STEP {joinStep} OF 3 &bull; ESCROW REGISTER</p>
                </div>
              </div>
              <button
                onClick={handleCloseJoinModal}
                className="p-1 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Container */}
            <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-5 bg-white">
              
              {/* STEP 1: SCHOLAR PROFILE CREDENTIALS */}
              {joinStep === 1 && (
                <div className="flex flex-col gap-4 animate-in fade-in duration-150">
                  <div className="p-3 bg-purple-50/50 border border-purple-100/60 rounded-xl">
                    <span className="text-[10px] font-bold font-mono text-purple-800 uppercase block mb-0.5">Scholar profile credentials</span>
                    <p className="text-[11px] text-slate-600 leading-normal">
                      Your profile is synced. Add your ORCID ID and tell us why you're a good fit.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold font-mono text-slate-700 uppercase">Scholar Name</label>
                      <input
                        type="text"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold font-mono text-slate-700 uppercase flex items-center justify-between">
                        <span>ORCID ID</span>
                        <span className="text-[9px] text-slate-400 normal-case font-normal">Optional</span>
                      </label>
                      <input
                        type="text"
                        value={profileOrcid}
                        onChange={(e) => setProfileOrcid(e.target.value)}
                        placeholder="0000-0002-xxxx-xxxx"
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Required "Why are you a good fit?" Textarea */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold font-mono text-slate-700 uppercase flex items-center justify-between">
                      <span>Why are you a good fit? <span className="text-rose-500">*</span></span>
                      <span className="text-[9px] text-slate-400 normal-case font-normal">Required field</span>
                    </label>
                    <textarea
                      rows={7}
                      required
                      value={fitReason}
                      onChange={(e) => setFitReason(e.target.value)}
                      placeholder="Briefly describe your relevant experience, skills, achievements, and why you are the right fit for this collaboration."
                      className="w-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-slate-800 placeholder-slate-400 resize-none"
                    />
                    <div className="text-[10px] text-slate-500 bg-slate-100/40 p-2.5 rounded-lg border border-slate-200/30 mt-1 space-y-1">
                      <p className="font-semibold text-slate-600 text-[10px]">Please briefly highlight:</p>
                      <ul className="list-disc list-inside space-y-0.5 text-[9px] text-slate-500 pl-1 font-sans">
                        <li>Relevant research experience & technical skills</li>
                        <li>Publications, academic projects, or active citations</li>
                        <li>Why you are interested & how you will contribute to the project</li>
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold font-mono text-slate-700 uppercase">Brief Collaboration Proposal</label>
                    <textarea
                      rows={3}
                      value={proposalBrief}
                      onChange={(e) => setProposalBrief(e.target.value)}
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs resize-none focus:outline-none"
                    />
                  </div>

                  <button
                    onClick={handleProceedToTerms}
                    disabled={!fitReason.trim()}
                    className="w-full text-center py-2.5 bg-slate-950 hover:bg-slate-800 disabled:bg-slate-300 text-white text-xs font-bold font-mono rounded-xl mt-4 cursor-pointer disabled:cursor-not-allowed transition-all"
                  >
                    Proceed to Policy Approvals
                  </button>
                </div>
              )}

              {/* STEP 2: POLICY AGREEMENTS */}
              {joinStep === 2 && (
                <div className="flex flex-col gap-4 animate-in fade-in duration-150">
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex gap-3 items-start">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="text-xs font-bold text-amber-800 uppercase tracking-wider font-mono">Academic Covenants</span>
                      <p className="text-[11px] text-amber-700 mt-0.5">
                        Please review and check the following parameters regarding code submission ethics and authorship eligibility.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4 my-2">
                    {/* Check 1 */}
                    <div className="flex gap-3 items-start p-3 bg-slate-50 rounded-xl border border-slate-200/60 shadow-sm">
                      <input
                        type="checkbox"
                        id="eth"
                        checked={acceptedEthics}
                        onChange={(e) => setAcceptedEthics(e.target.checked)}
                        className="mt-1 h-4 w-4 text-purple-600 focus:ring-purple-500 rounded cursor-pointer"
                      />
                      <label htmlFor="eth" className="text-xs text-slate-700 leading-normal cursor-pointer">
                        <span className="font-bold text-slate-800 block">Accept Research Ethics Policy</span>
                        I verify that all simulation datasets, code parameters, or physical measurements I submit under this study will be structurally authentic and exempt from fabrication or intentional noise falsification.
                      </label>
                    </div>

                    {/* Check 2 */}
                    <div className="flex gap-3 items-start p-3 bg-slate-50 rounded-xl border border-slate-200/60 shadow-sm">
                      <input
                        type="checkbox"
                        id="col"
                        checked={acceptedCollaboration}
                        onChange={(e) => setAcceptedCollaboration(e.target.checked)}
                        className="mt-1 h-4 w-4 text-purple-600 focus:ring-purple-500 rounded cursor-pointer"
                      />
                      <label htmlFor="col" className="text-xs text-slate-700 leading-normal cursor-pointer">
                        <span className="font-bold text-slate-800 block">Accept Collaboration Agreement</span>
                        I acknowledge that any collaboration-related fees or arrangements are independent agreements between collaborators. <span className="font-semibold text-slate-900">Payment does not guarantee authorship, publication, or preferential treatment</span>, which are awarded solely on the basis of meaningful contributions.
                      </label>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={() => setJoinStep(1)}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold font-mono rounded-xl cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleProceedToPayment}
                      disabled={!acceptedEthics || !acceptedCollaboration}
                      className="flex-1 text-center py-2.5 bg-slate-950 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold font-mono rounded-xl cursor-pointer"
                    >
                      Proceed to Secure Escrow
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: APPLICATION SUBMITTED CONFIRMATION */}
              {joinStep === 3 && (
                <div className="flex flex-col gap-5 text-center items-center py-6 animate-in fade-in zoom-in-95 duration-200">
                  <div className="w-14 h-14 bg-purple-50 rounded-full flex items-center justify-center text-purple-600 border border-purple-100">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold text-purple-600 uppercase bg-purple-50 px-2 py-0.5 rounded tracking-widest border border-purple-200">
                      Application Lodged Successfully
                    </span>
                    <h2 className="font-display font-bold text-lg text-slate-900 mt-3">
                      Review Pending System Admin & Lead Approval
                    </h2>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed mt-2">
                      Your proposal brief and credentials have been transmitted to the Project Lead <strong>{joiningProject.ownerName}</strong>. 
                    </p>
                    <p className="text-[11px] text-purple-600 font-mono italic max-w-sm mx-auto mt-2 bg-purple-50/50 p-2 border border-purple-100 rounded-xl">
                      Once the Project Lead reviews and accepts your request, you will receive an Official Offer under your Scholar Dashboard to complete payment and claim your study seat!
                    </p>
                  </div>

                  <button
                    onClick={handleCloseJoinModal}
                    className="w-full py-2.5 bg-slate-900 hover:bg-slate-850 text-white text-xs font-bold font-mono rounded-xl transition-all cursor-pointer shadow-md"
                  >
                    Return to Explore
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* ==================== UPGRADE MODAL ==================== */}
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
