/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Sparkles, MessageSquare, ShieldAlert, ArrowRight, HelpCircle } from 'lucide-react';

import Header from './components/Header';
import Sidebar from './components/Sidebar';
import LandingPage from './components/LandingPage';
import ExploreView from './components/ExploreView';
import ProjectDetailView from './components/ProjectDetailView';
import PublishProjectForm from './components/PublishProjectForm';
import DashboardView from './components/DashboardView';
import LegalPages from './components/LegalPages';
import MembershipView from './components/MembershipView';
import ResearchServicesView from './components/ResearchServicesView';
import AuthGate from './components/AuthGate';
import { useToast } from './components/Toast';

import { UserRole, UserProfile, ResearchProject, ProjectApplication, ScheduledMeeting, NotificationItem, PaymentTransaction, isSuperAdmin, isSuperAdminEmail } from './types';
import { validateUserVerification } from './lib/verification';
import { 
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
  appwriteSignOut, 
  saveUserProfile, 
  getUserProfile, 
  saveProjectToAppwrite, 
  updateProjectInAppwrite,
  fetchProjectsFromAppwrite, 
  saveApplicationToAppwrite, 
  fetchApplicationsFromAppwrite, 
  saveTransactionToAppwrite, 
  fetchTransactionsFromAppwrite,
  saveWithdrawalToAppwrite,
  fetchWithdrawalsFromAppwrite,
  saveMeetingToAppwrite,
  fetchMeetingsFromAppwrite,
  saveNotificationToAppwrite,
  fetchNotificationsFromAppwrite,
  fetchMessagesFromAppwrite,
  deleteProjectFromAppwrite,
  deleteApplicationFromAppwrite,
  deleteTransactionFromAppwrite,
  client,
  account,
  IS_PLACEHOLDER,
  DATABASE_ID,
  getCurrentUserId
} from './lib/appwrite';
import { auth, onAuthStateChanged } from './lib/firebase';

export default function App() {
  const toast = useToast();
  const [activeView, setActiveView] = useState<string>('landing');
  const [currentRole, setCurrentRole] = useState<UserRole>('Researcher');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [checkoutOfferId, setCheckoutOfferId] = useState<string | null>(null);
  const [dashboardSubTab, setDashboardSubTab] = useState<any>('metrics');
  
  // Dynamic Profile mapping
  const [userProfileState, setUserProfileState] = useState<UserProfile | null>(null);
  const setUserProfile = (profileOrFn: any) => {
    if (typeof profileOrFn === 'function') {
      setUserProfileState((prev) => {
        const next = profileOrFn(prev);
        if (next && isSuperAdminEmail(next.email)) {
          return {
            ...next,
            role: 'Admin',
            subscriptionTier: 'SUPER_ADMIN',
            membershipType: 'Luminary',
            scholarVerifiedStatus: 'Verified Researcher',
            isVerified: true
          };
        }
        return next;
      });
    } else {
      let profile = profileOrFn;
      if (profile && isSuperAdminEmail(profile.email)) {
        profile = {
          ...profile,
          role: 'Admin',
          subscriptionTier: 'SUPER_ADMIN',
          membershipType: 'Luminary',
          scholarVerifiedStatus: 'Verified Researcher',
          isVerified: true
        };
      }
      setUserProfileState(profile);
    }
  };
  const userProfile = userProfileState;

  // Core collections synced to React state (raw, populated exclusively from Appwrite for auth users)
  const [rawProjects, setRawProjects] = useState<ResearchProject[]>([]);
  const [rawTransactions, setRawTransactions] = useState<PaymentTransaction[]>([]);
  const [rawWithdrawals, setRawWithdrawals] = useState<any[]>([]);
  const [rawApplications, setRawApplications] = useState<ProjectApplication[]>([]);
  const [rawMeetings, setRawMeetings] = useState<ScheduledMeeting[]>([]);
  const [rawNotifications, setRawNotifications] = useState<NotificationItem[]>([]);
  const [rawMessages, setRawMessages] = useState<any[]>([]);
  const [detailProject, setDetailProject] = useState<ResearchProject | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Compute filtered collections reactively to avoid state sync race conditions and stale closures
  const projects = useMemo(() => {
    return rawProjects.filter(p => p.status !== 'DELETED');
  }, [rawProjects]);

  const applications = useMemo(() => {
    if (!isAuthenticated || !userProfile || !userProfile.id) return [];
    if (userProfile.role === 'Admin' || isSuperAdmin(userProfile)) return rawApplications;
    
    return rawApplications.filter(a => {
      if (userProfile.role === 'Collaborator') {
        return a.applicantId === userProfile.id;
      }
      if (userProfile.role === 'Researcher') {
        const myProjIds = rawProjects.filter(p => p.ownerId === userProfile.id).map(p => p.id);
        return myProjIds.includes(a.projectId) || a.applicantId === userProfile.id;
      }
      return false;
    });
  }, [rawApplications, isAuthenticated, userProfile, rawProjects]);

  const transactions = useMemo(() => {
    if (!isAuthenticated || !userProfile || !userProfile.id) return [];
    if (userProfile.role === 'Admin' || isSuperAdmin(userProfile)) return rawTransactions;

    return rawTransactions.filter(t => {
      if (userProfile.role === 'Researcher') {
        const myProjIds = rawProjects.filter(p => p.ownerId === userProfile.id).map(p => p.id);
        return myProjIds.includes(t.projectId);
      }
      if (userProfile.role === 'Collaborator') {
        return t.billingName === userProfile.name || t.projectId === userProfile.id;
      }
      return false;
    });
  }, [rawTransactions, isAuthenticated, userProfile, rawProjects]);

  const withdrawals = useMemo(() => {
    if (!isAuthenticated || !userProfile || !userProfile.id) return [];
    if (userProfile.role === 'Admin' || isSuperAdmin(userProfile)) return rawWithdrawals;

    return rawWithdrawals.filter(w => w.ownerId === userProfile.id || w.userId === userProfile.id);
  }, [rawWithdrawals, isAuthenticated, userProfile]);

  const meetings = useMemo(() => {
    if (!isAuthenticated || !userProfile || !userProfile.id) return [];
    if (userProfile.role === 'Admin' || isSuperAdmin(userProfile)) return rawMeetings;

    const myName = (userProfile.name || '').toLowerCase();
    const myEmail = (userProfile.email || '').toLowerCase();

    return rawMeetings.filter(m =>
      m.attendees?.some((att: string) => {
        if (!att) return false;
        const lowerAtt = att.toLowerCase();
        return (myName && lowerAtt.includes(myName)) || (myEmail && lowerAtt.includes(myEmail));
      })
    );
  }, [rawMeetings, isAuthenticated, userProfile]);

  const notifications = useMemo(() => {
    if (!isAuthenticated || !userProfile || !userProfile.id) return [];
    return rawNotifications.filter(n => 
      (n as any).userId === userProfile.id &&
      !n.title?.includes('[EMAIL SIMULATION]') &&
      !n.id?.startsWith('sim_email_')
    );
  }, [rawNotifications, isAuthenticated, userProfile]);

  const unreadMessagesCount = useMemo(() => {
    if (!isAuthenticated || !userProfile || !userProfile.id) return 0;
    return rawMessages.filter(m => m.sender !== 'You' && m.unread !== false).length;
  }, [rawMessages, isAuthenticated, userProfile]);

  const unreadNotificationsCount = useMemo(() => {
    if (!isAuthenticated || !userProfile || !userProfile.id) return 0;
    return notifications.filter(n => !n.read).length;
  }, [notifications, isAuthenticated, userProfile]);

  // Modals / Panels toggles
  const [activeLegalPage, setActiveLegalPage] = useState<string | null>(null);

  const handleOpenLegal = (pageId: string) => {
    if (pageId === 'authorship' || pageId === 'authorship_standard') {
      setActiveView('about');
      setDetailProject(null);
    } else {
      setActiveLegalPage(pageId);
    }
  };

  // Admin dynamic project approvals tracking
  const [adminApprovedProjects, setAdminApprovedProjects] = useState<Record<string, 'Approved' | 'Rejected' | 'Pending'>>({});

  // One-time cache purge on mount to eliminate legacy mock cache structures from the browser
  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key) {
            const isMockCache = key === 'celeste_cache_projects' || 
                                key === 'celeste_cache_applications' || 
                                key === 'celeste_cache_transactions' ||
                                key === 'celeste_cache_withdrawals' ||
                                key === 'celeste_cache_meetings' ||
                                key === 'celeste_cache_messages';
            
            if (
              isMockCache ||
              (key.startsWith('celeste_') && 
               !key.startsWith('celeste_cache_') && 
               !key.startsWith('celeste_user_profile_') && 
               !key.startsWith('celeste_analytics_'))
            ) {
              keysToRemove.push(key);
            }
          }
        }
        keysToRemove.forEach(k => {
          localStorage.removeItem(k);
        });
      } catch (err) {
        console.warn("Could not purge stale local storage keys:", err);
      }
    }
  }, []);

  // Support direct URLs like /checkout/[offerId] and custom SPA routing
  useEffect(() => {
    const handleUrlRouting = () => {
      const path = window.location.pathname;
      const match = path.match(/^\/checkout\/([^/]+)/);
      const servicesMatch = path.match(/^\/research-services\/([^/]+)/);
      if (path === '/pricing') { 
        setActiveView('pricing'); 
      } else if (match) {
        const offerId = match[1];
        setCheckoutOfferId(offerId);
        setActiveView('checkout');
      } else if (servicesMatch || path === '/research-services' || path === '/services') {
        setActiveView('services');
      }
    };

    handleUrlRouting();
    window.addEventListener('popstate', handleUrlRouting);
    return () => window.removeEventListener('popstate', handleUrlRouting);
  }, []);

  // 1. Authenticated state listener (Firebase Auth Session Persistence)
  useEffect(() => {
    setIsLoading(true);
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          console.log("Firebase Auth User is authenticated:", firebaseUser.uid);
          setIsAuthenticated(true);
          
          let profile = await getUserProfile(firebaseUser.uid);
          if (!profile) {
            // Create user profile if it doesn't exist in Appwrite
            profile = {
              id: firebaseUser.uid,
              userId: firebaseUser.uid,
              firebaseUid: firebaseUser.uid,
              name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || 'Scholar User',
              email: firebaseUser.email || '',
              avatar: '/default_avatar.jpg',
              role: 'Collaborator',
              isVerified: false,
              skills: ['Python', 'Data Science', 'Machine Learning'],
              reputationScore: 0,
              institution: '',
              country: 'India',
              bio: 'Dedicated researcher focusing on machine learning and computational biology.',
              education: 'Ph.D. Computer Science',
              subscriptionTier: 'Explorer',
              subscriptionStatus: 'INACTIVE',
              upiId: '',
              razorpayMe: '',
              createdAt: new Date().toISOString()
            };
            await saveUserProfile(firebaseUser.uid, profile);
          } else {
            // Check subscription expiration
            if (profile.subscriptionEnd) {
              const expiryDate = new Date(profile.subscriptionEnd);
              const now = new Date();
              if (now > expiryDate) {
                profile.subscriptionTier = 'Explorer';
                profile.isProMember = false;
                profile.subscriptionEnd = undefined;
                profile.subscriptionStart = undefined;
                profile.subscriptionStatus = 'EXPIRED';
                await saveUserProfile(firebaseUser.uid, profile);
              }
            }
          }
          
          const rawMerged: UserProfile = {
            ...profile,
            id: firebaseUser.uid,
            userId: firebaseUser.uid,
            firebaseUid: firebaseUser.uid,
            name: (profile && profile.name) || firebaseUser.displayName || 'Scholar User',
            email: (profile && profile.email) || firebaseUser.email || '',
            avatar: (profile && profile.avatar) || '/default_avatar.jpg',
            role: (profile && profile.role) || 'Collaborator',
            skills: (profile && profile.skills) || ['Python', 'Data Science', 'Machine Learning'],
            reputationScore: (profile && profile.reputationScore) || 0,
            institution: (profile && profile.institution) || '',
            country: (profile && profile.country) || 'India',
            bio: (profile && profile.bio) || 'Dedicated researcher focusing on machine learning and computational biology.',
            education: (profile && profile.education) || 'Ph.D. Computer Science',
            googleScholar: (profile && profile.googleScholar) || '',
            orcid: (profile && profile.orcid) || '',
            linkedin: (profile && profile.linkedin) || '',
            website: (profile && profile.website) || '',
            researchInterests: (profile && profile.researchInterests) || ['Machine Learning', 'Data Science'],
            membershipType: (profile && profile.membershipType) || 'Explorer',
            subscriptionTier: (profile && profile.subscriptionTier) || 'Explorer',
            subscriptionStatus: (profile && profile.subscriptionStatus) || 'INACTIVE',
            subscriptionStartDate: (profile && profile.subscriptionStartDate),
            subscriptionEnd: (profile && profile.subscriptionEnd),
            paymentId: (profile && profile.paymentId),
            orderId: (profile && profile.orderId),
            upiId: (profile && profile.upiId) || '',
            razorpayMe: (profile && profile.razorpayMe) || '',
            scholarVerifiedStatus: profile?.scholarVerifiedStatus || 'Unverified',
            createdAt: (profile && profile.createdAt) || new Date().toISOString()
          };

          const isSuper = isSuperAdminEmail(firebaseUser.email || rawMerged.email);
          if (isSuper) {
            rawMerged.subscriptionTier = 'SUPER_ADMIN';
            rawMerged.membershipType = 'Luminary'; // Keeps it compatible with expected type if strict check on membershipType is done, or we can use custom
            rawMerged.role = 'Admin';
            rawMerged.scholarVerifiedStatus = 'Verified Researcher';
          }

          const vStatus = validateUserVerification(rawMerged);
          const mergedProfile: UserProfile = {
            ...rawMerged,
            isVerified: isSuper || (vStatus.isEligible && rawMerged.scholarVerifiedStatus === 'Verified Researcher'),
            verificationStatus: isSuper ? 'VERIFIED' : vStatus.status
          };

          setUserProfile(mergedProfile);
          setCurrentRole(mergedProfile.role || 'Collaborator');
          
          // Auto route out of login on successful check
          setActiveView((prev) => prev === 'login' ? 'landing' : prev);
        } else {
          console.log("Firebase Auth User is unauthenticated.");
          setIsAuthenticated(false);
          setUserProfile(null);
          setCurrentRole('Collaborator');
          setActiveView(prev => prev === 'dashboard' || prev === 'publish' || prev === 'checkout' ? 'landing' : prev);
        }
      } catch (err) {
        console.error("Check auth error:", err);
        setIsAuthenticated(false);
        setUserProfile(null);
        setCurrentRole('Collaborator');
        
      } finally {
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // 1b. Automatically track and update proposal and collaboration counts per user in Appwrite/Firestore
  useEffect(() => {
    if (!isAuthenticated || !userProfile?.id) return;

    // Count only RESERVED and ACTIVE positions as collaborations.
    const activeCollabs = rawApplications.filter(
      (a) => a.applicantId === userProfile.id && (a.status === 'RESERVED' || a.status === 'ACTIVE')
    );
    const activeCollabsCount = activeCollabs.length;

    // Track proposal and collaboration counts per user in Appwrite.
    const userProjects = rawProjects.filter(p => p.ownerId === userProfile.id);
    
    // Proposal counts reset according to the user's billing cycle.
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
      return cycleStart;
    };

    const billingCycleStart = getCurrentBillingCycleStart(userProfile.subscriptionStartDate);
    const billingCycleProjects = userProjects.filter(p => {
      const createdDate = p.createdAt ? new Date(p.createdAt) : new Date();
      return createdDate >= billingCycleStart;
    });
    const billingCycleProjectsCount = billingCycleProjects.length;

    const currentPropsCount = userProfile.proposalCount || 0;
    const currentCollabCount = userProfile.collaborationCount || 0;

    if (currentPropsCount !== billingCycleProjectsCount || currentCollabCount !== activeCollabsCount) {
      const updatedProfile = {
        ...userProfile,
        proposalCount: billingCycleProjectsCount,
        collaborationCount: activeCollabsCount
      };
      setUserProfile(updatedProfile);
      saveUserProfile(userProfile.id, updatedProfile).catch(err => {
        console.warn("Failed to sync tracked counts to Appwrite/Firestore:", err);
      });
    }
  }, [rawApplications, rawProjects, userProfile?.id, isAuthenticated]);

  // 2. Real-time Appwrite sync with proper data isolation (no dummy data for logged-in users)
  useEffect(() => {
    let active = true;

    async function syncAllData() {
      try {
        let projs: any[] = [];
        try {
          projs = await fetchProjectsFromAppwrite();
        } catch (e) {
          console.warn("Failed to fetch projects from Appwrite/Firestore:", e);
        }

        let apps: any[] = [];
        let txs: any[] = [];
        let wths: any[] = [];
        let meets: any[] = [];
        let notifs: any[] = [];
        let msgs: any[] = [];

        const hasAuth = isAuthenticated || !!getCurrentUserId();

        if (hasAuth) {
          try {
            apps = await fetchApplicationsFromAppwrite();
          } catch (e) {
            console.warn("Failed to fetch applications:", e);
          }

          try {
            txs = await fetchTransactionsFromAppwrite();
          } catch (e) {
            console.warn("Failed to fetch transactions:", e);
          }

          try {
            wths = await fetchWithdrawalsFromAppwrite();
          } catch (e) {
            console.warn("Failed to fetch withdrawals:", e);
          }

          try {
            meets = await fetchMeetingsFromAppwrite();
          } catch (e) {
            console.warn("Failed to fetch meetings:", e);
          }

          try {
            notifs = await fetchNotificationsFromAppwrite();
          } catch (e) {
            console.warn("Failed to fetch notifications:", e);
          }

          try {
            msgs = await fetchMessagesFromAppwrite();
          } catch (e) {
            console.warn("Failed to fetch messages:", e);
          }
        }

        if (!active) return;

        setRawProjects(projs || []);
        setRawApplications(apps || []);
        setRawTransactions(txs || []);
        setRawWithdrawals(wths || []);
        setRawMeetings(meets || []);
        setRawNotifications(notifs || []);
        setRawMessages(msgs || []);
      } catch (err) {
        console.warn("Appwrite real-time synchronization lookup failed. Using local cache fallback.", err);
      }
    }

    syncAllData();

    // Subscribe to all database collections in Appwrite
    let unsubscribe = () => {};
    if (!IS_PLACEHOLDER) {
      try {
        unsubscribe = client.subscribe(`databases.${DATABASE_ID}.collections.*.documents`, () => {
          syncAllData();
        });
      } catch (err) {
        console.warn("Appwrite real-time subscription failed:", err);
      }
    }

    // Fallback polling timer (runs every 4 seconds to sync any background database transactions)
    const interval = setInterval(syncAllData, 4000);

    return () => {
      active = false;
      unsubscribe();
      clearInterval(interval);
    };
  }, [isAuthenticated]);

  // 3. Email & Password Handlers
  const handleSignIn = async (email: string, password: string) => {
    try {
      const user = await signInWithEmail(email, password);
      toast.success(`Welcome back, ${user.displayName || email.split("@")[0]}!`);
      
      const profile = await getUserProfile(user.uid);
      const raw: UserProfile = {
        ...profile,
        id: user.uid,
        userId: user.uid,
        firebaseUid: user.uid,
        name: (profile && profile.name) || user.displayName || email.split("@")[0],
        email: (profile && profile.email) || user.email || email,
        avatar: (profile && profile.avatar) || '/default_avatar.jpg',
        role: (profile && profile.role) || 'Collaborator',
        skills: (profile && profile.skills) || ['Python', 'Data Science', 'Machine Learning'],
        reputationScore: (profile && profile.reputationScore) || 0,
        googleScholar: (profile && profile.googleScholar) || '',
        orcid: (profile && profile.orcid) || '',
        linkedin: (profile && profile.linkedin) || '',
        website: (profile && profile.website) || '',
        institution: (profile && profile.institution) || '',
        country: (profile && profile.country) || 'India',
        bio: (profile && profile.bio) || 'Dedicated researcher focusing on machine learning and computational biology.',
        education: (profile && profile.education) || 'Ph.D. Computer Science',
        researchInterests: (profile && profile.researchInterests) || ['Machine Learning', 'Data Science'],
        upiId: (profile && profile.upiId) || '',
        razorpayMe: (profile && profile.razorpayMe) || '',
        scholarVerifiedStatus: profile?.scholarVerifiedStatus || 'Unverified',
        membership: (profile && profile.membership) || 'Explorer',
        membershipType: (profile && profile.membershipType) || 'Explorer',
        createdAt: (profile && profile.createdAt) || new Date().toISOString()
      };

      const vStatus = validateUserVerification(raw);
      const mergedProfile: UserProfile = {
        ...raw,
        isVerified: vStatus.isEligible && raw.scholarVerifiedStatus === 'Verified Researcher',
        verificationStatus: vStatus.status
      };

      await saveUserProfile(user.uid, mergedProfile);
      setUserProfile(mergedProfile);
      setCurrentRole(mergedProfile.role || 'Collaborator');
      setIsAuthenticated(true);
      setActiveView('landing');
    } catch (err: any) {
      toast.error(err.message || "Login failed. Please check your credentials.");
      throw err;
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const user = await signInWithGoogle();
      toast.success(`Welcome, ${user.displayName}!`);
      
      const profile = await getUserProfile(user.uid);
      const raw: UserProfile = {
        ...profile,
        id: user.uid,
        userId: user.uid,
        firebaseUid: user.uid,
        name: (profile && profile.name) || user.displayName || user.email?.split("@")[0] || 'Scholar',
        email: (profile && profile.email) || user.email || '',
        avatar: (profile && profile.avatar) || user.photoURL || '/default_avatar.jpg',
        role: (profile && profile.role) || 'Collaborator',
        skills: (profile && profile.skills) || ['Python', 'Data Science', 'Machine Learning'],
        reputationScore: (profile && profile.reputationScore) || 0,
        googleScholar: (profile && profile.googleScholar) || '',
        orcid: (profile && profile.orcid) || '',
        linkedin: (profile && profile.linkedin) || '',
        website: (profile && profile.website) || '',
        institution: (profile && profile.institution) || '',
        country: (profile && profile.country) || 'India',
        bio: (profile && profile.bio) || 'Dedicated researcher focusing on machine learning and computational biology.',
        education: (profile && profile.education) || 'Ph.D. Computer Science',
        researchInterests: (profile && profile.researchInterests) || ['Machine Learning', 'Data Science'],
        upiId: (profile && profile.upiId) || '',
        razorpayMe: (profile && profile.razorpayMe) || '',
        scholarVerifiedStatus: profile?.scholarVerifiedStatus || 'Unverified',
        membership: (profile && profile.membership) || 'Explorer',
        membershipType: (profile && profile.membershipType) || 'Explorer',
        createdAt: (profile && profile.createdAt) || new Date().toISOString()
      };

      const vStatus = validateUserVerification(raw);
      const mergedProfile: UserProfile = {
        ...raw,
        isVerified: vStatus.isEligible && raw.scholarVerifiedStatus === 'Verified Researcher',
        verificationStatus: vStatus.status
      };

      await saveUserProfile(user.uid, mergedProfile);
      setUserProfile(mergedProfile);
      setCurrentRole(mergedProfile.role || 'Collaborator');
      setIsAuthenticated(true);
      setActiveView('landing');
    } catch (err: any) {
      toast.error(err.message || "Google sign-in failed. Please try again.");
      throw err;
    }
  };

  const handleSignUp = async (email: string, password: string, name: string) => {
    try {
      const user = await signUpWithEmail(email, password, name);
      toast.success(`Account registered successfully! Welcome ${name}.`);

      const profile = await getUserProfile(user.uid);
      const raw: UserProfile = {
        ...profile,
        id: user.uid,
        userId: user.uid,
        firebaseUid: user.uid,
        name: (profile && profile.name) || user.displayName || name,
        email: (profile && profile.email) || user.email || email,
        avatar: (profile && profile.avatar) || '/default_avatar.jpg',
        role: (profile && profile.role) || 'Collaborator',
        skills: (profile && profile.skills) || ['Python', 'Data Science', 'Machine Learning'],
        reputationScore: (profile && profile.reputationScore) || 0,
        googleScholar: (profile && profile.googleScholar) || '',
        orcid: (profile && profile.orcid) || '',
        linkedin: (profile && profile.linkedin) || '',
        website: (profile && profile.website) || '',
        institution: (profile && profile.institution) || '',
        country: (profile && profile.country) || 'India',
        bio: (profile && profile.bio) || 'Dedicated researcher focusing on machine learning and computational biology.',
        education: (profile && profile.education) || 'Ph.D. Computer Science',
        researchInterests: (profile && profile.researchInterests) || ['Machine Learning', 'Data Science'],
        upiId: (profile && profile.upiId) || '',
        razorpayMe: (profile && profile.razorpayMe) || '',
        scholarVerifiedStatus: profile?.scholarVerifiedStatus || 'Unverified',
        membership: (profile && profile.membership) || 'Explorer',
        membershipType: (profile && profile.membershipType) || 'Explorer',
        createdAt: (profile && profile.createdAt) || new Date().toISOString()
      };

      const vStatus = validateUserVerification(raw);
      const mergedProfile: UserProfile = {
        ...raw,
        isVerified: vStatus.isEligible && raw.scholarVerifiedStatus === 'Verified Researcher',
        verificationStatus: vStatus.status
      };

      await saveUserProfile(user.uid, mergedProfile);
      setUserProfile(mergedProfile);
      setCurrentRole(mergedProfile.role || 'Collaborator');
      setIsAuthenticated(true);
      setActiveView('landing');
    } catch (err: any) {
      toast.error(err.message || "Registration failed. Please try again.");
      throw err;
    }
  };

  const handleSignOut = async () => {
    try {
      await appwriteSignOut();
      setIsAuthenticated(false);
      setUserProfile(null);
      setCurrentRole('Collaborator');
      
      toast.success("Signed out successfully.");
    } catch (err: any) {
      toast.error("Failed to sign out: " + err.message);
    }
  };

  const handleUpdateProfile = async (updatedFields: Partial<UserProfile>) => {
    setUserProfile((prev) => {
      if (!prev) return null;
      if (updatedFields.role) {
        setCurrentRole(updatedFields.role);
      }
      const merged = { ...prev, ...updatedFields };
      const vResult = validateUserVerification(merged);

      let isVerified = false;
      let verificationStatus = vResult.status;

      if (vResult.isEligible && (merged.scholarVerifiedStatus === 'Verified Researcher' || merged.verificationStatus === 'VERIFIED')) {
        isVerified = true;
        verificationStatus = 'VERIFIED';
      } else {
        isVerified = false;
        if (!vResult.isEligible) {
          verificationStatus = 'INCOMPLETE';
          if (merged.scholarVerifiedStatus === 'Verified Researcher') {
            merged.scholarVerifiedStatus = 'Unverified';
          }
        }
      }

      const next: UserProfile = {
        ...merged,
        isVerified,
        verificationStatus
      };

      if (isAuthenticated && prev?.id) {
        saveUserProfile(prev.id, next);
      }
      return next;
    });
  };

  // Sync role to userProfile details dynamically
  useEffect(() => {
    if (isAuthenticated && userProfile?.id) {
      setUserProfile((prev) => {
        if (!prev) return null;
        const next = { ...prev, role: currentRole };
        saveUserProfile(prev.id, next);
        return next;
      });
    }
  }, [currentRole, isAuthenticated]);

  // Actions
  const handleMarkNotificationRead = async (id: string) => {
    setRawNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    if (isAuthenticated) {
      const found = rawNotifications.find(n => n.id === id);
      if (found) {
        await saveNotificationToAppwrite({ ...found, read: true });
      }
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    const unread = rawNotifications.filter(n => !n.read && n.userId === userProfile?.id);
    if (unread.length === 0) return;
    
    setRawNotifications(prev => prev.map(n => n.userId === userProfile?.id ? { ...n, read: true } : n));
    if (isAuthenticated) {
      await Promise.all(unread.map(n => saveNotificationToAppwrite({ ...n, read: true })));
    }
  };

  const handleApplyToProject = async (appData: Omit<ProjectApplication, 'id' | 'appliedAt'>) => {
    if (!isAuthenticated) {
      toast.info("Please sign in to apply.");
      
      return;
    }
    const newApp: ProjectApplication = {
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
    }

    // Send Notification to Applicant
    const applicantNotif: NotificationItem = {
      id: `not_app_submit_${Date.now()}`,
      userId: userProfile?.id || '',
      title: 'Application Submitted',
      message: `Your application for "${appData.projectTitle}" has been submitted successfully.`,
      type: 'info',
      timestamp: 'Just now',
      read: false,
    };
    await saveNotificationToAppwrite(applicantNotif);
    setRawNotifications((prev) => [applicantNotif, ...prev]);

    // Send Notification to Owner
    const project = rawProjects.find((p) => p.id === appData.projectId);
    if (project && project.ownerId) {
      const ownerNotif: NotificationItem = {
        id: `not_app_recv_${Date.now()}`,
        userId: project.ownerId,
        title: 'New Application Received',
        message: `${appData.applicantName} has applied to collaborate on "${project.title}".`,
        type: 'info',
        timestamp: 'Just now',
        read: false,
      };
      await saveNotificationToAppwrite(ownerNotif);
      setRawNotifications((prev) => [ownerNotif, ...prev]);
    }

    // Log transaction
    if (appData.paymentStatus === 'Paid') {
      const amount = appData.paymentAmount || 0;
      const platformFee = Math.round(amount * 0.2);
      const earnings = amount - platformFee;
      const newTx: PaymentTransaction = {
        id: `pay_${Date.now()}`,
        projectId: appData.projectId,
        projectTitle: appData.projectTitle,
        amount,
        platformFee,
        earnings,
        status: 'Success',
        paymentMethod: 'UPI',
        date: new Date().toISOString().split('T')[0],
        invoiceNo: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        billingName: appData.applicantName,
      };
      await saveTransactionToAppwrite(newTx);
      setRawTransactions((prev) => [...prev, newTx]);
    }

    // Create custom notifications
    const alertNotif: NotificationItem = {
      id: `not_${Date.now()}`,
      userId: userProfile?.id || '',
      title: 'Joined Study Slot',
      message: `Your payment was accepted. You are now an active collaborator on "${appData.projectTitle}".`,
      type: 'success',
      timestamp: 'Just now',
      read: false,
    };
    await saveNotificationToAppwrite(alertNotif);
    setRawNotifications((prev) => [alertNotif, ...prev]);
  };

  const handleUpdateProject = async (updatedProj: ResearchProject) => {
    // 1. Update local state instantly for lightning fast feedback
    setRawProjects((prev) => prev.map((p) => p.id === updatedProj.id ? updatedProj : p));
    
    // 2. Persist to Appwrite
    if (isAuthenticated) {
      await saveProjectToAppwrite(updatedProj);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    setRawProjects((prev) => prev.map((p) => p.id === projectId ? { ...p, status: 'DELETED' } : p));
    if (isAuthenticated) {
      await updateProjectInAppwrite(projectId, { status: 'DELETED' });
    }
    toast.success("Proposal deleted successfully.");
  };

  const handlePublishProject = async (projData: any) => {
    if (!isAuthenticated) {
      toast.info("Please sign in to publish a research proposal.");
      
      return;
    }

    if (!userProfile) {
      toast.error("Your user profile is not loaded yet. Please try again.");
      return;
    }

    // Subscription Limits check
    const userProjects = rawProjects.filter(p => p.ownerId === userProfile.id);
    
    // Proposal counts reset according to the user's billing cycle.
    const getCurrentBillingCycleStart = (subStartDateStr?: string) => {
      const now = new Date();
      if (!subStartDateStr) {
        // Default to 1st of current calendar month
        return new Date(now.getFullYear(), now.getMonth(), 1);
      }
      const subDate = new Date(subStartDateStr);
      const startDay = subDate.getDate();
      let cycleStart = new Date(now.getFullYear(), now.getMonth(), startDay);
      if (now < cycleStart) {
        cycleStart = new Date(now.getFullYear(), now.getMonth() - 1, startDay);
      }
      return cycleStart;
    };

    const billingCycleStart = getCurrentBillingCycleStart(userProfile.subscriptionStartDate);
    const currentBillingCycleProjects = userProjects.filter(p => {
      const createdDate = p.createdAt ? new Date(p.createdAt) : new Date();
      return createdDate >= billingCycleStart;
    });

    const tier = (userProfile.membershipType || userProfile.membership || 'Explorer').toLowerCase();
    let maxProposals = 5;
    let tierName = 'Celesté Explorer';
    if (isSuperAdmin(userProfile)) {
      maxProposals = Infinity;
      tierName = 'Super Admin';
    } else if (tier === 'scholar' || tier === 'pro') {
      maxProposals = 100;
      tierName = 'Celesté Scholar';
    } else if (tier === 'plus') {
      maxProposals = 1000;
      tierName = 'Celesté Plus';
    } else if (tier === 'luminary' || tier === 'infinite' || tier === 'custom') {
      maxProposals = Infinity;
      tierName = 'Celesté Luminary';
    }

    if (currentBillingCycleProjects.length >= maxProposals) {
      toast.error("You've reached your proposal publishing limit for this month.");
      setActiveView('membership');
      return;
    }

    // Dynamically upgrade role to Researcher so they can view and manage their hosted study
    if (userProfile.role !== 'Researcher' && userProfile.role !== 'Admin') {
      const updatedProfile = { ...userProfile, role: 'Researcher' as const };
      setUserProfile(updatedProfile);
      setCurrentRole('Researcher');
      await saveUserProfile(userProfile.id, updatedProfile);
      toast.info("Your account role has been dynamically upgraded to 'Researcher' so you can configure slots and review applicants for your new study!");
    }

    const defaultSlots = projData.slotsDetails && projData.slotsDetails.length > 0
      ? projData.slotsDetails
      : [];
    if (defaultSlots.length === 0) {
      const openSlotsNum = typeof projData.openSlots === 'number' ? projData.openSlots : parseInt(projData.openSlots as any) || 3;
      for (let i = 0; i < openSlotsNum; i++) {
        defaultSlots.push({
          id: `proj_${Date.now()}_slot_${i + 1}`,
          title: `${projData.researchArea} Associate #${i + 1}`,
          price: projData.price || 15000,
          status: 'Open' as const,
        });
      }
    }

    const newProj: ResearchProject = {
      ...projData,
      id: `proj_${Date.now()}`,
      createdAt: new Date().toISOString(),
      ownerId: userProfile.id,
      ownerName: userProfile.name,
      ownerAvatar: userProfile.avatar,
      isOwnerVerified: userProfile.isVerified,
      rating: 5.0,
      reviews: [],
      slotsDetails: defaultSlots,
      adminStatus: 'Approved',
      editHistory: [
        {
          id: `h_${Date.now()}_init`,
          timestamp: new Date().toLocaleString('en-IN'),
          authorName: userProfile.name,
          summary: 'Initial project publication on Celesté workspace.',
          changes: ['Created study', 'Defined objectives', `Set price to ₹${(projData.price || 15000).toLocaleString('en-IN')}`]
        }
      ]
    };
    await saveProjectToAppwrite(newProj);
    setRawProjects((prev) => [...prev, newProj]);

    // Set dashboard subtab to my_projects to show user their published project immediately
    setDashboardSubTab('my_projects');

    // Track as approved automatically
    setAdminApprovedProjects((prev) => ({ ...prev, [newProj.id]: 'Approved' }));

    // Alert
    const alertNotif: NotificationItem = {
      id: `not_${Date.now()}`,
      userId: userProfile.id,
      title: 'Proposal Hosted',
      message: `Your proposal "${projData.title}" has been successfully listed on the explore platform.`,
      type: 'success',
      timestamp: 'Just now',
      read: false,
    };
    await saveNotificationToAppwrite(alertNotif);
    setRawNotifications((prev) => [alertNotif, ...prev]);
  };

  // Researcher Applicant Approval
  const handleApproveApplication = async (id: string, slotId?: string, slotTitle?: string) => {
    const matched = rawApplications.find((a) => a.id === id);
    if (matched) {
      const nextApp = { 
        ...matched, 
        status: 'Approved' as const, 
        paymentStatus: 'Unpaid' as const,
        slotId,
        slotTitle
      };
      setRawApplications((prev) => prev.map((a) => a.id === id ? nextApp : a));

      if (isAuthenticated) {
        await saveApplicationToAppwrite(nextApp);
      }

      // Dynamic notification alerting scholar they have an active pending offer to purchase
      const alertNotif: NotificationItem = {
        id: `not_${Date.now()}`,
        userId: matched.applicantId,
        title: 'Application Accepted',
        message: `Your collaboration application for "${matched.projectTitle}" was accepted. Please complete the cooperative support fee payment to claim your seat.`,
        type: 'success',
        timestamp: 'Just now',
        read: false,
      };
      
      const deadlineNotif: NotificationItem = {
        id: `not_deadline_${Date.now()}`,
        userId: matched.applicantId,
        title: 'Payment Deadline Started',
        message: `Your 48-hour payment deadline for "${matched.projectTitle}" has started. Complete the payment to avoid position expiration.`,
        type: 'alert',
        timestamp: 'Just now',
        read: false,
      };

      setRawNotifications((prev) => [alertNotif, deadlineNotif, ...prev]);

      if (isAuthenticated) {
        await saveNotificationToAppwrite(alertNotif);
        await saveNotificationToAppwrite(deadlineNotif);
      }
    }
  };

  const handleRejectApplication = async (id: string) => {
    const matched = rawApplications.find((a) => a.id === id);
    if (matched) {
      const nextApp = { ...matched, status: 'Rejected' as const };
      setRawApplications((prev) => prev.map((a) => a.id === id ? nextApp : a));

      if (isAuthenticated) {
        await saveApplicationToAppwrite(nextApp);
      }

      // Notify the applicant of rejection
      const alertNotif: NotificationItem = {
        id: `not_app_rej_${Date.now()}`,
        userId: matched.applicantId,
        title: 'Application Rejected',
        message: `Your collaboration application for "${matched.projectTitle}" was not accepted by the Project Lead at this time.`,
        type: 'alert',
        timestamp: 'Just now',
        read: false,
      };
      setRawNotifications((prev) => [alertNotif, ...prev]);
      if (isAuthenticated) {
        await saveNotificationToAppwrite(alertNotif);
      }
    }
  };

  const handleExpirePosition = async (id: string) => {
    const matched = rawApplications.find((a) => a.id === id);
    if (matched) {
      const nextApp = { ...matched, status: 'EXPIRED' as const };
      setRawApplications((prev) => prev.map((a) => a.id === id ? nextApp : a));

      if (isAuthenticated) {
        await saveApplicationToAppwrite(nextApp);
      }

      const alertNotif: NotificationItem = {
        id: `not_expire_${Date.now()}`,
        userId: matched.applicantId,
        title: 'Position Expired',
        message: `Your payment deadline for "${matched.projectTitle}" has passed. The position has expired.`,
        type: 'alert',
        timestamp: 'Just now',
        read: false,
      };
      setRawNotifications((prev) => [alertNotif, ...prev]);
      if (isAuthenticated) {
        await saveNotificationToAppwrite(alertNotif);
      }
    }
  };

  // Direct Direct-to-Owner Payment Proof Confirmations
  const handleConfirmOwnerPayment = async (id: string) => {
    const matched = rawApplications.find((a) => a.id === id);
    if (matched) {
      const nextApp = {
        ...matched,
        status: 'RESERVED' as any,
        paymentStatus: 'Paid' as any,
        step2Status: 'Paid' as any,
      };

      // Mark assigned slot as Reserved & decrement openSlots count
      const projectData = rawProjects.find(p => p.id === matched.projectId);
      if (projectData) {
        const updatedSlots = projectData.slotsDetails?.map((s: any) => {
          if (s.id === matched.slotId) {
            return { ...s, status: 'Reserved', assignedToName: matched.applicantName };
          }
          return s;
        }) || [];

        const newOpenSlotsCount = Math.max(0, (projectData.openSlots || 1) - 1);
        
        const updatedProj = {
          ...projectData,
          slotsDetails: updatedSlots,
          openSlots: newOpenSlotsCount,
        };

        setRawProjects((prev) => prev.map((p) => p.id === matched.projectId ? updatedProj : p));
        if (isAuthenticated) {
          await updateProjectInAppwrite(matched.projectId, {
            slotsDetails: updatedSlots,
            openSlots: newOpenSlotsCount,
          });
        }
      }

      setRawApplications((prev) => prev.map((a) => a.id === id ? nextApp : a));
      if (isAuthenticated) {
        await saveApplicationToAppwrite(nextApp);
      }

      // Notify the applicant of reservation activation
      const alertNotif: NotificationItem = {
        id: `not_active_${Date.now()}`,
        userId: matched.applicantId,
        title: 'Collaboration RESERVED',
        message: `Congratulations! The Project Lead verified your direct payment for "${matched.projectTitle}". Your seat is now RESERVED. Please confirm collaboration start to activate.`,
        type: 'success',
        timestamp: 'Just now',
        read: false,
      };
      setRawNotifications((prev) => [alertNotif, ...prev]);
      if (isAuthenticated) {
        await saveNotificationToAppwrite(alertNotif);
      }
    }
  };

  const handleRejectOwnerPayment = async (id: string) => {
    const matched = rawApplications.find((a) => a.id === id);
    if (matched) {
      const nextApp = {
        ...matched,
        status: 'SELECTED' as any,
        paymentStatus: 'PLATFORM_FEE_PAID' as any,
        proofUrl: '',
        proofTxId: '',
        proofUploadedAt: '',
      };
      setRawApplications((prev) => prev.map((a) => a.id === id ? nextApp : a));
      if (isAuthenticated) {
        await saveApplicationToAppwrite(nextApp);
      }

      // Notify the applicant of rejection
      const alertNotif: NotificationItem = {
        id: `not_rej_${Date.now()}`,
        userId: matched.applicantId,
        title: 'Payment Proof Rejected',
        message: `The Project Lead reviewed and rejected your submitted payment proof for "${matched.projectTitle}". Please check your transaction details and re-upload.`,
        type: 'alert',
        timestamp: 'Just now',
        read: false,
      };
      setRawNotifications((prev) => [alertNotif, ...prev]);
      if (isAuthenticated) {
        await saveNotificationToAppwrite(alertNotif);
      }
    }
  };

  const handleConfirmCollaborationStart = async (id: string, role: 'Collaborator' | 'Researcher') => {
    const matched = rawApplications.find((a) => a.id === id);
    if (matched) {
      const isApplicant = role === 'Collaborator';
      const updatedApplicantConfirm = isApplicant ? true : (matched.applicantConfirmedStart || false);
      const updatedOwnerConfirm = !isApplicant ? true : (matched.ownerConfirmedStart || false);
      
      const bothConfirmed = updatedApplicantConfirm && updatedOwnerConfirm;
      
      const nextApp = {
        ...matched,
        applicantConfirmedStart: updatedApplicantConfirm,
        ownerConfirmedStart: updatedOwnerConfirm,
        status: bothConfirmed ? 'ACTIVE' : 'RESERVED' as any,
      };

      setRawApplications((prev) => prev.map((a) => a.id === id ? nextApp : a));
      if (isAuthenticated) {
        await saveApplicationToAppwrite(nextApp);
      }
      
      if (bothConfirmed) {
        toast.success("Collaboration is now ACTIVE! Both parties have confirmed start.");
        
        // Notify applicant
        const collabAlert: NotificationItem = {
          id: `not_active_${Date.now()}_applicant`,
          userId: matched.applicantId,
          title: 'Collaboration ACTIVE',
          message: `The study "${matched.projectTitle}" is now officially active! Both you and the Investigator confirmed the start.`,
          type: 'success',
          timestamp: 'Just now',
          read: false,
        };
        setRawNotifications((prev) => [collabAlert, ...prev]);
        if (isAuthenticated) {
          await saveNotificationToAppwrite(collabAlert);
        }

        // Notify owner
        const projectData = rawProjects.find(p => p.id === matched.projectId);
        if (projectData && projectData.ownerId) {
          const ownerAlert: NotificationItem = {
            id: `not_active_${Date.now()}_owner`,
            userId: projectData.ownerId,
            title: 'Collaboration ACTIVE',
            message: `Your collaboration with "${matched.applicantName}" on "${matched.projectTitle}" is now active!`,
            type: 'success',
            timestamp: 'Just now',
            read: false,
          };
          setRawNotifications((prev) => [ownerAlert, ...prev]);
          if (isAuthenticated) {
            await saveNotificationToAppwrite(ownerAlert);
          }
        }
      } else {
        toast.success(`You confirmed the start of collaboration. Awaiting other party.`);
      }
    }
  };

  const handleCompleteCollaboration = async (id: string) => {
    const matched = rawApplications.find((a) => a.id === id);
    if (matched) {
      const nextApp = {
        ...matched,
        status: 'COMPLETED' as any,
      };

      setRawApplications((prev) => prev.map((a) => a.id === id ? nextApp : a));
      if (isAuthenticated) {
        await saveApplicationToAppwrite(nextApp);
      }

      toast.success("Collaboration marked as COMPLETED successfully.");

      // Notify applicant
      const alertNotif: NotificationItem = {
        id: `not_comp_${Date.now()}`,
        userId: matched.applicantId,
        title: 'Collaboration Completed!',
        message: `Your research collaboration on "${matched.projectTitle}" has been marked as COMPLETED by the Investigator. Thank you for your contributions!`,
        type: 'success',
        timestamp: 'Just now',
        read: false,
      };
      setRawNotifications((prev) => [alertNotif, ...prev]);
      if (isAuthenticated) {
        await saveNotificationToAppwrite(alertNotif);
      }
    }
  };

  // Admin Project Listings Approvals
  const handleApproveProjectByAdmin = async (id: string) => {
    const matchedProj = rawProjects.find((p) => p.id === id);
    if (matchedProj) {
      const updatedProj = { ...matchedProj, adminStatus: 'Approved' as const };
      if (isAuthenticated) {
        await saveProjectToAppwrite(updatedProj);
      }
      
      const alertNotif: NotificationItem = {
        id: `not_${Date.now()}`,
        userId: matchedProj.ownerId,
        title: 'Listing Approved',
        message: `Admin Finch cleared study "${matchedProj.title}" for listing on the global platform.`,
        type: 'success',
        timestamp: 'Just now',
        read: false,
      };
      if (isAuthenticated) {
        await saveNotificationToAppwrite(alertNotif);
      }
    }
  };

  const handleRejectProjectByAdmin = async (id: string) => {
    const matchedProj = rawProjects.find((p) => p.id === id);
    if (matchedProj) {
      const updatedProj = { ...matchedProj, adminStatus: 'Rejected' as const };
      if (isAuthenticated) {
        await saveProjectToAppwrite(updatedProj);
      }

      const alertNotif: NotificationItem = {
        id: `not_${Date.now()}`,
        userId: matchedProj.ownerId,
        title: 'Listing Rejected',
        message: `Admin Finch rejected study "${matchedProj.title}" from listing.`,
        type: 'alert',
        timestamp: 'Just now',
        read: false,
      };
      if (isAuthenticated) {
        await saveNotificationToAppwrite(alertNotif);
      }
    }
  };

  const handleApplyForSlot = async (projectId: string, slotId: string) => {
    if (!isAuthenticated) {
      toast.info("Please sign in to reserve a position on this research project.");
      
      return;
    }
    if (!userProfile) {
      toast.error("Your user profile is not loaded yet. Please try again.");
      return;
    }

    // Enforce subscription collaboration limit check
    const userActiveCollaborationsCount = rawApplications.filter(
      (a) => a.applicantId === userProfile.id && (a.status === 'RESERVED' || a.status === 'ACTIVE')
    ).length;

    const userTier = userProfile.membershipType || userProfile.membership || 'Explorer';
    const maxColl = isSuperAdmin(userProfile) ? Infinity :
                   userTier.toLowerCase() === 'scholar' ? 25 :
                   userTier.toLowerCase() === 'plus' ? 100 :
                   userTier.toLowerCase() === 'luminary' ? Infinity : 5;

    if (userActiveCollaborationsCount >= maxColl) {
      toast.error("You've reached your collaboration limit for this month.");
      setActiveView('membership');
      return;
    }

    // 1. Create a unique application in Appwrite
    const newAppId = `app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newApp: ProjectApplication = {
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
    }

    // 2. Direct to Checkout Page!
    toast.success('Successfully applied! Waiting for Project Lead approval.');
    if (window.location.pathname !== '/pricing') { setActiveView('dashboard'); }
    setDetailProject(null);
  };

  const handleViewProject = async (project: ResearchProject) => {
    setDetailProject(project);
    const updatedProj = {
      ...project,
      viewsCount: (project.viewsCount || 0) + 1
    };
    await handleUpdateProject(updatedProj);
  };

  // Joined Projects List for active checking
  const joinedProjectIds = applications
    .filter((a) => a.applicantId === userProfile?.id && (a.status === 'RESERVED' || a.status === 'ACTIVE' || a.status === 'COMPLETED'))
    .map((a) => a.projectId);

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#faf9fe] font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-purple-500 border-t-transparent animate-spin" />
          <p className="text-purple-900 font-medium tracking-tight">Restoring your session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="h-screen w-screen bg-[#faf9fe] flex items-center justify-center relative overflow-hidden font-sans">
        {/* Dynamic background glowing orbs / mesh gradients for light luxury aesthetic */}
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-purple-200/25 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-cyan-150/20 blur-[130px] pointer-events-none" />
        <div className="absolute top-[40%] left-[40%] w-[450px] h-[450px] rounded-full bg-fuchsia-100/15 blur-[110px] pointer-events-none" />
        
        <AuthGate 
          onSignIn={handleSignIn} 
          onSignUp={handleSignUp}
          onGoogleSignIn={handleGoogleSignIn}
        />
      </div>
    );
  }
  console.log("RENDERING APP, activeView is " + activeView);

  return (
    <div className="h-screen w-screen bg-[#faf9fe] flex flex-col overflow-hidden font-sans selection:bg-purple-100 selection:text-purple-800 relative">
      
      {/* Upper Navigation Navbar spanning the entire top width */}
      <Header
        user={userProfile}
        onChangeRole={setCurrentRole}
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotificationRead}
        onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        onOpenLegal={handleOpenLegal}
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          setDetailProject(null);
        }}
        onNavigateToProfile={() => {
          if (window.location.pathname !== '/pricing') { setActiveView('dashboard'); }
          setDashboardSubTab('profile');
          setDetailProject(null);
        }}
        isAuthenticated={isAuthenticated}
        onSignIn={() => setActiveView('login')}
        onSignOut={handleSignOut}
      />

      {/* Dynamic background glowing orbs / mesh gradients for light luxury aesthetic */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-purple-200/25 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-cyan-150/20 blur-[130px] pointer-events-none" />
      <div className="absolute top-[40%] left-[40%] w-[450px] h-[450px] rounded-full bg-fuchsia-100/15 blur-[110px] pointer-events-none" />

      {/* Main layout container with Sidebar and Central Workspace */}
      <div className="flex flex-1 overflow-hidden h-[calc(100vh-64px)] relative pb-16 lg:pb-0">
        <Sidebar
          user={userProfile}
          activeView={activeView}
          dashboardSubTab={dashboardSubTab}
          setDashboardSubTab={setDashboardSubTab}
          onNavigate={(view) => {
            setActiveView(view);
            setDetailProject(null);
          }}
          onOpenLegal={handleOpenLegal}
          unreadMessagesCount={unreadMessagesCount}
          unreadNotificationsCount={unreadNotificationsCount}
        />

        {/* Central Scrollable View Container */}
        <main className="flex-1 overflow-y-auto relative p-6 md:p-8 lg:p-10 lg:ml-[300px] scrollbar-thin">
          {detailProject ? (
            <ProjectDetailView
              project={detailProject}
              user={userProfile}
              onBack={() => setDetailProject(null)}
              isJoined={joinedProjectIds.includes(detailProject.id)}
              onApplyForSlot={handleApplyForSlot}
              onUpdateProject={handleUpdateProject}
              applications={rawApplications}
              onAcceptCollaboration={async (appId) => {
                if (!userProfile) return;
                try {
                  
                  setRawApplications(prev => prev.map(a => a.id === appId ? { ...a, status: 'ACTIVE' } as ProjectApplication : a));
                  toast.success('Collaboration accepted successfully!');
                } catch (e) {
                  toast.error('Failed to accept collaboration');
                }
              }}
              onNavigate={(tab) => {
                setDetailProject(null);
                setActiveView(tab as any);
              }}
              onJoin={() => {
                setActiveView('explore');
                // Auto trigger payment flow in explore for this project
                setTimeout(() => {
                  const joinBtn = document.querySelector(`button[onClick*="handleStartJoin"]`);
                  if (joinBtn) (joinBtn as HTMLButtonElement).click();
                }, 100);
              }}
            />
          ) : (
            <>
              {activeView === 'landing' && (
                <LandingPage
                  onNavigate={setActiveView}
                  onOpenLegal={handleOpenLegal}
                />
              )}

              {activeView === 'explore' && (
                <ExploreView
                  projects={projects}
                  user={userProfile}
                  onApplyToProject={handleApplyToProject}
                  joinedProjectIds={joinedProjectIds}
                  onOpenDetail={handleViewProject}
                  onUpdateProfile={handleUpdateProfile}
                  onUpdateProject={handleUpdateProject}
                  onNavigate={setActiveView}
                />
              )}

              {activeView === 'dashboard' && (
                !isAuthenticated ? (
                  <AuthGate 
                    onSignIn={handleSignIn} 
                    onSignUp={handleSignUp}
                    onGoogleSignIn={handleGoogleSignIn}
                  />
                ) : !userProfile ? (
                  <div className="flex flex-col items-center justify-center min-h-[50vh] p-6 text-center">
                    <div className="w-10 h-10 rounded-full border-4 border-purple-500 border-t-transparent animate-spin mb-4" />
                    <p className="text-slate-500 font-mono text-xs">Loading user profile node...</p>
                  </div>
                ) : (
                  <DashboardView
                    user={userProfile}
                    projects={projects}
                    applications={applications}
                    onApproveApplication={handleApproveApplication}
                    onRejectApplication={handleRejectApplication}
                    onApproveProjectByAdmin={handleApproveProjectByAdmin}
                    onRejectProjectByAdmin={handleRejectProjectByAdmin}
                    meetings={meetings}
                    onOpenLegal={handleOpenLegal}
                    onNavigate={setActiveView}
                    transactions={transactions}
                    onSetTransactions={(updater) => {
                      setRawTransactions((prev) => {
                        const next = typeof updater === 'function' ? updater(prev) : updater;
                        
                        // Sync updates and creations
                        next.forEach((tx) => {
                          const existing = prev.find(p => p.id === tx.id);
                          if (!existing || JSON.stringify(existing) !== JSON.stringify(tx)) {
                            if (isAuthenticated) {
                              saveTransactionToAppwrite(tx);
                            }
                          }
                        });

                        // Sync deletions
                        prev.forEach((tx) => {
                          const existsInNext = next.some(t => t.id === tx.id);
                          if (!existsInNext) {
                            if (isAuthenticated) {
                              deleteTransactionFromAppwrite(tx.id);
                            }
                          }
                        });

                        return next;
                      });
                    }}
                    withdrawals={withdrawals}
                    onSetWithdrawals={(updater) => {
                      setRawWithdrawals((prev) => {
                        const next = typeof updater === 'function' ? updater(prev) : updater;
                        next.forEach((w) => {
                          const existing = prev.find(p => p.id === w.id);
                          if (!existing || JSON.stringify(existing) !== JSON.stringify(w)) {
                            if (isAuthenticated) {
                              saveWithdrawalToAppwrite(w);
                            }
                          }
                        });
                        return next;
                      });
                    }}
                    onUpdateProject={handleUpdateProject}
                    onDeleteProject={handleDeleteProject}
                    onUpdateProfile={handleUpdateProfile}
                    activeSubTab={dashboardSubTab}
                    setActiveSubTab={setDashboardSubTab}
                    messages={rawMessages}
                    notifications={rawNotifications}
                    onMarkNotificationRead={handleMarkNotificationRead}
                    onConfirmOwnerPayment={handleConfirmOwnerPayment}
                    onRejectOwnerPayment={handleRejectOwnerPayment}
                    onConfirmCollaborationStart={handleConfirmCollaborationStart}
                    onCompleteCollaboration={handleCompleteCollaboration}
                  />
                )
              )}

              {activeView === 'publish' && (
                !isAuthenticated ? (
                  <AuthGate 
                    onSignIn={handleSignIn} 
                    onSignUp={handleSignUp}
                    onGoogleSignIn={handleGoogleSignIn}
                  />
                ) : (
                  <PublishProjectForm
                    onPublish={handlePublishProject}
                    onNavigate={setActiveView}
                  />
                )
              )}

              {activeView === 'about' && (
                <LegalPages
                  pageId="authorship"
                  isPage={true}
                  onClose={() => {
                    if (isAuthenticated) {
                      if (window.location.pathname !== '/pricing') { setActiveView('dashboard'); }
                    } else {
                      setActiveView('landing');
                    }
                  }}
                />
              )}

              

              {activeView === 'pricing' && (
                <MembershipView
                  user={userProfile}
                  projects={projects}
                  onUpdateProfile={handleUpdateProfile}
                  onAddTransaction={(tx) => setRawTransactions((prev) => [tx, ...prev])}
                  onNavigate={(view) => {
                    setActiveView(view);
                    setDetailProject(null);
                  }}
                />
              )}

              {activeView === 'services' && (
                <ResearchServicesView
                  user={userProfile}
                  onNavigate={(view) => {
                    setActiveView(view);
                    setDetailProject(null);
                  }}
                />
              )}
            </>
          )}

          {/* Global Footer */}
          <footer className="mt-20 pt-8 pb-4 border-t border-slate-200/60 flex flex-col sm:flex-row items-center justify-between text-[10px] font-mono text-slate-400 tracking-wider uppercase gap-4">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900">CELESTÉ R&D</span>
              <span>© {new Date().getFullYear()}</span>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => { setActiveView('pricing'); setDetailProject(null); }} className="hover:text-purple-600 transition-colors cursor-pointer">
                Pricing
              </button>
              <button onClick={() => setActiveLegalPage('policies')} className="hover:text-purple-600 transition-colors cursor-pointer">
                Terms, Governance & Policies
              </button>
            </div>
          </footer>
        </main>
      </div>

      {/* ==================== GLOBAL FLOATING BUTTONS & DIALOGS ==================== */}

      {/* Governance Legal Pages Dialogue overlay */}
      {activeLegalPage && (
        <LegalPages
          pageId={activeLegalPage}
          onClose={() => setActiveLegalPage(null)}
        />
      )}

    </div>
  );
}
