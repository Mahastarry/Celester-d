/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ArrowRight,
  Award, TrendingUp, DollarSign, Calendar, MessageSquare, ShieldAlert, 
  CheckCircle2, XCircle, Users, User, FileText, ChevronRight, Play, RefreshCw, Star, Info,
  Edit, Plus, Download, History, Wallet, CreditCard, ArrowUpRight, ArrowDownRight, Landmark, Check, Settings, Briefcase,
  Upload, Image, MapPin, Trash2, Globe, Sliders, Sparkles, ShieldCheck, BookOpen, Bell, Mail, Loader2, MoreVertical,
  Bookmark, Eye, EyeOff, Palette,
  Crown, Receipt, Lock, Shield, ExternalLink, Copy, Clock, AlertTriangle, FileSpreadsheet, Share2, Key, LifeBuoy, Zap,
} from 'lucide-react';
import { UserProfile, ResearchProject, ProjectApplication, ScheduledMeeting, PaymentTransaction, getAvatarUrl, formatCompensation } from '../types';
import { uploadFileToAppwrite, saveMessageToAppwrite, fetchMessagesFromAppwrite, saveNotificationToAppwrite } from '../lib/appwrite';
import { validateUserVerification, validateGoogleScholarUrl } from '../lib/verification';
import { useToast } from './Toast';

function dataURLtoFile(dataurl: string, filename: string) {
  try {
    const arr = dataurl.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/png';
    const bstr = atob(arr[arr.length - 1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  } catch (err) {
    console.error("Failed to parse data URL to file:", err);
    return null;
  }
}

interface DashboardViewProps {
  user: UserProfile;
  projects: ResearchProject[];
  applications: ProjectApplication[];
  onApproveApplication: (id: string, slotId?: string, slotTitle?: string) => void;
  onRejectApplication: (id: string) => void;
  onApproveProjectByAdmin: (id: string) => void;
  onRejectProjectByAdmin: (id: string) => void;
  meetings: ScheduledMeeting[];
  onOpenLegal: (page: string) => void;
  onNavigate: (view: string) => void;
  transactions: PaymentTransaction[];
  onSetTransactions: React.Dispatch<React.SetStateAction<PaymentTransaction[]>>;
  withdrawals: any[];
  onSetWithdrawals: React.Dispatch<React.SetStateAction<any[]>>;
  onUpdateProject: (project: ResearchProject) => void;
  onDeleteProject?: (id: string) => void;
  onUpdateProfile?: (updatedFields: Partial<UserProfile>) => void;
  onAcceptCollaboration?: (id: string) => void;
  activeSubTab?: any;
  setActiveSubTab?: any;
  notifications?: any[];
  onMarkNotificationRead?: (id: string) => void;
  messages?: any[];
  onConfirmOwnerPayment?: (id: string) => void;
  onRejectOwnerPayment?: (id: string) => void;
  onConfirmCollaborationStart?: (id: string, role: 'Collaborator' | 'Researcher') => void;
  onCompleteCollaboration?: (id: string) => void;
}

export default function DashboardView({
  user,
  projects,
  applications,
  onApproveApplication,
  onRejectApplication,
  onApproveProjectByAdmin,
  onRejectProjectByAdmin,
  meetings,
  onOpenLegal,
  onNavigate,
  transactions,
  onSetTransactions,
  withdrawals,
  onSetWithdrawals,
  onUpdateProject,
  onDeleteProject,
  onUpdateProfile,
  onAcceptCollaboration,
  activeSubTab: propActiveSubTab,
  setActiveSubTab: propSetActiveSubTab,
  notifications,
  onMarkNotificationRead,
  messages,
  onConfirmOwnerPayment,
  onRejectOwnerPayment,
  onConfirmCollaborationStart,
  onCompleteCollaboration,
}: DashboardViewProps) {
  const toast = useToast();
  // Modal / Editing states for slot management
  const [editingProject, setEditingProject] = useState<ResearchProject | null>(null);
  const [confirmAction, setConfirmAction] = useState<{message: string, onConfirm: () => void} | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editCompensationType, setEditCompensationType] = useState('Negotiable');
  const [editCostAmount, setEditCostAmount] = useState('');
  const [editFeeStructure, setEditFeeStructure] = useState<'Fixed' | 'Range' | 'Hourly' | 'Negotiable' | 'Unpaid'>('Fixed');
  const [editFixedFeeAmount, setEditFixedFeeAmount] = useState<string>('25000');
  const [editMinFeeAmount, setEditMinFeeAmount] = useState<string>('10000');
  const [editMaxFeeAmount, setEditMaxFeeAmount] = useState<string>('25000');
  const [editHourlyRateAmount, setEditHourlyRateAmount] = useState<string>('1500');
  const [editPaymentMethod, setEditPaymentMethod] = useState<'UPI' | 'Bank Transfer' | 'Negotiable'>('UPI');
  const [editSharePaymentDetails, setEditSharePaymentDetails] = useState<boolean>(true);
  const [editOwnerUpiId, setEditOwnerUpiId] = useState('');
  const [editBankName, setEditBankName] = useState('');
  const [editAccountNo, setEditAccountNo] = useState('');
  const [editIfscCode, setEditIfscCode] = useState('');
  const [editRequiredSkills, setEditRequiredSkills] = useState('');
  const [editPublicationGoal, setEditPublicationGoal] = useState('');

  // Individual slot input states mapping (Slot ID -> Value)
  const [slotTitleInputs, setSlotTitleInputs] = useState<Record<string, string>>({});
  const [slotFeeInputs, setSlotFeeInputs] = useState<Record<string, string>>({});
  const [slotStatusInputs, setSlotStatusInputs] = useState<Record<string, 'Open' | 'Reserved' | 'Joined' | 'Filled'>>({});
  const [slotAssignedToInputs, setSlotAssignedToInputs] = useState<Record<string, string>>({});

  // Withdrawal States
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState(0);
  const [bankName, setBankName] = useState('');
  const [accountNo, setAccountNo] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [withdrawSuccessMsg, setWithdrawSuccessMsg] = useState<string | null>(null);

  // Invoice / Receipt overlay modals
  const [activeInvoiceTx, setActiveInvoiceTx] = useState<PaymentTransaction | null>(null);
  const [activeReceiptTx, setActiveReceiptTx] = useState<PaymentTransaction | null>(null);
  const [activeMenuTxId, setActiveMenuTxId] = useState<string | null>(null);

  // Sub-Tab Navigation (elevated to App state if props are passed)
  const [localSubTab, setLocalSubTab] = useState<any>('metrics');
  const activeSubTab = propActiveSubTab !== undefined ? propActiveSubTab : localSubTab;
  const setActiveSubTab = propSetActiveSubTab !== undefined ? propSetActiveSubTab : setLocalSubTab;

  // Scholar Profile & Payout Editor States
  const [profileName, setProfileName] = useState(user.name || '');
  const [profileFontColor, setProfileFontColor] = useState(user.fontColor || '#0f172a');
  const [profileInstitution, setProfileInstitution] = useState(user.institution || '');
  const [profileBio, setProfileBio] = useState(user.bio || '');
  const [profileOrcid, setProfileOrcid] = useState(user.orcid || '');
  const [profileLinkedin, setProfileLinkedin] = useState(user.linkedin || '');
  const [profileSkills, setProfileSkills] = useState(user.skills ? user.skills.join(', ') : '');
  const [profileBankName, setProfileBankName] = useState(user.bankName || '');
  const [profileAccountNo, setProfileAccountNo] = useState(user.accountNo || user.accountNumber || '');
  const [profileIfscCode, setProfileIfscCode] = useState(user.ifscCode || user.ifsc || '');
  const [profileUpiId, setProfileUpiId] = useState(user.upiId || '');
  const [profileRazorpayMe, setProfileRazorpayMe] = useState(user.razorpayMe || '');
  const [profilePaypal, setProfilePaypal] = useState(user.paypal || '');
  const [profilePreferredPaymentMode, setProfilePreferredPaymentMode] = useState<'UPI' | 'Bank Transfer' | 'Razorpay.me' | 'PayPal' | 'Negotiable'>((user.preferredPaymentMode as any) || 'UPI');
  const [profilePaymentInstructions, setProfilePaymentInstructions] = useState(user.paymentInstructions || '');
  const [showPayoutDetails, setShowPayoutDetails] = useState(false);
  const [profileAvatar, setProfileAvatar] = useState(getAvatarUrl(user.avatar));
  const [profileBanner, setProfileBanner] = useState(user.bannerImage || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200');
  const [profileCountry, setProfileCountry] = useState(user.country || 'India');
  const [profileEducation, setProfileEducation] = useState(user.education || 'Ph.D. Computer Science');
  const [profileWebsite, setProfileWebsite] = useState(user.website || '');
  const [profileGoogleScholar, setProfileGoogleScholar] = useState(user.googleScholar || '');
  const [profileGithub, setProfileGithub] = useState(user.github || '');
  const [profileInterests, setProfileInterests] = useState(user.researchInterests ? user.researchInterests.join(', ') : '');
  const [profilePubs, setProfilePubs] = useState<{ id: string; title: string; venue: string; year: number; doi?: string; link?: string }[]>(user.publicationsList || []);

  // Sub-tab view toggle inside Profile & Payments hub ('profile' vs 'payments')
  const [profileViewMode, setProfileViewMode] = useState<'profile' | 'payments'>(
    activeSubTab === 'payments' ? 'payments' : 'profile'
  );

  React.useEffect(() => {
    if (activeSubTab === 'payments') {
      setProfileViewMode('payments');
    } else if (activeSubTab === 'profile') {
      setProfileViewMode('profile');
    }
  }, [activeSubTab]);

  // Privacy Settings States
  const [privacyShowEmail, setPrivacyShowEmail] = useState(user.privacySettings?.showEmail ?? true);
  const [privacyAllowMessages, setPrivacyAllowMessages] = useState(user.privacySettings?.allowDirectMessages ?? true);
  const [privacyShowScholarBadge, setPrivacyShowScholarBadge] = useState(user.privacySettings?.showScholarBadge ?? true);
  const [privacyPublicProfile, setPrivacyPublicProfile] = useState(user.privacySettings?.publicProfile ?? true);

  // Account Deletion & Refund Modal States
  const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');
  const [selectedRefundTx, setSelectedRefundTx] = useState<PaymentTransaction | null>(null);
  const [refundReasonInput, setRefundReasonInput] = useState('');

  const [scholarVerifiedStatus, setScholarVerifiedStatus] = useState<'Verified Researcher' | 'Pending Verification' | 'Verification Failed' | 'Unverified'>(
    user.scholarVerifiedStatus || 'Unverified'
  );
  const [scholarDetails, setScholarDetails] = useState<any>(user.scholarDetails || null);
  const [isScholarVerifying, setIsScholarVerifying] = useState(false);
  const [scholarVerifyError, setScholarVerifyError] = useState<string | null>(null);

  const runScholarVerification = async (urlToVerify: string): Promise<any> => {
    if (!urlToVerify || !urlToVerify.trim()) {
      setScholarVerifiedStatus('Unverified');
      setScholarDetails(null);
      setScholarVerifyError(null);
      return null;
    }

    // 1. Validate Google Scholar URL format & reject fake/placeholder links
    const scholarCheck = validateGoogleScholarUrl(urlToVerify);
    if (!scholarCheck.isValid) {
      const msg = `Google Scholar URL error: ${scholarCheck.error || 'Placeholder or fake links are rejected.'}`;
      toast.error(msg);
      setScholarVerifyError(msg);
      setScholarVerifiedStatus('Verification Failed');
      throw new Error(msg);
    }

    setIsScholarVerifying(true);
    setScholarVerifyError(null);
    setScholarVerifiedStatus('Pending Verification');

    try {
      const response = await fetch('/api/scholar/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlToVerify })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        const errMsg = data.error || 'Google Scholar profile verification failed.';
        setScholarVerifiedStatus('Verification Failed');
        setScholarVerifyError(errMsg);
        setScholarDetails(null);
        throw new Error(errMsg);
      }

      setScholarVerifiedStatus('Verified Researcher');
      setScholarDetails(data.details);
      setScholarVerifyError(null);

      // Check profile completeness for overall badge eligibility
      const currentFormProfile: Partial<UserProfile> = {
        name: profileName,
        avatar: profileAvatar,
        bio: profileBio,
        institution: profileInstitution,
        country: profileCountry,
        education: profileEducation,
        website: profileWebsite,
        researchInterests: profileInterests ? profileInterests.split(',').map(s => s.trim()).filter(Boolean) : [],
        skills: profileSkills ? profileSkills.split(',').map(s => s.trim()).filter(Boolean) : [],
        googleScholar: urlToVerify,
        orcid: profileOrcid,
        linkedin: profileLinkedin,
      };

      const vCheck = validateUserVerification(currentFormProfile);
      if (!vCheck.isEligible) {
        toast.success(`Google Scholar link verified! To earn the full Verified Researcher Badge, complete: ${vCheck.missingFields.join(', ')}`);
      } else {
        toast.success('Google Scholar link verified & profile 100% eligible for Verified Researcher badge!');
      }

      return data.details;
    } catch (err: any) {
      console.error('Scholar verification failed:', err);
      setScholarVerifiedStatus('Verification Failed');
      const msg = err.message || 'An error occurred during verification.';
      setScholarVerifyError(msg);
      throw err;
    } finally {
      setIsScholarVerifying(false);
    }
  };

  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);

  // States for custom image cropper modal
  const [cropperSrc, setCropperSrc] = useState<string | null>(null);
  const [cropScale, setCropScale] = useState(1);
  const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 });
  const [isDraggingCrop, setIsDraggingCrop] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Project Lead Accept Collaborator slot election state
  const [approveSelection, setApproveSelection] = useState<{ app: ProjectApplication; proj: ResearchProject } | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');

  // Messages Tab interactive Sub-states
  const [messagesContact, setMessagesContact] = useState('Dr. Evelyn Vance');
  const [messagesVal, setMessagesVal] = useState('');
  
  const INITIAL_MESSAGES_HISTORY = {};

  const [messagesHistory, setMessagesHistory] = useState<Record<string, any[]>>(INITIAL_MESSAGES_HISTORY);

  React.useEffect(() => {
    async function loadMessages() {
      try {
        const msgs = messages !== undefined ? messages : await fetchMessagesFromAppwrite();
        const grouped: Record<string, any[]> = {};
        if (msgs && msgs.length > 0) {
          msgs.forEach((m) => {
            let contactName = m.contact;
            let displaySender = m.sender;

            const isSenderMe = m.senderId === user.id || m.firebaseUid === user.id;
            const isRecipientMe = m.recipientId === user.id || m.recipientName === user.name;

            if (isSenderMe) {
              contactName = m.recipientName || m.contact;
              displaySender = 'You';
            } else if (isRecipientMe) {
              contactName = m.senderName || m.contact;
              displaySender = m.senderName || m.sender;
            }

            if (contactName) {
              if (!grouped[contactName]) {
                grouped[contactName] = [];
              }
              if (!grouped[contactName].some(existing => existing.id === m.id)) {
                grouped[contactName].push({
                  id: m.id,
                  sender: displaySender,
                  text: m.text,
                  time: m.time
                });
              }
            }
          });
        }
        setMessagesHistory(grouped);
        const contacts = Object.keys(grouped);
        if (contacts.length > 0 && !grouped[messagesContact]) {
          setMessagesContact(contacts[0]);
        }
      } catch (err) {
        console.warn("Could not fetch messages from Appwrite:", err);
      }
    }
    loadMessages();
  }, [messages, user.id, user.name]);

  // Notifications filtering state
  const [notificationFilter, setNotificationFilter] = useState<'all' | 'unread' | 'system'>('all');
  const [localNotifications, setLocalNotifications] = useState<any[]>([]);

  // Sync state when user prop changes
  React.useEffect(() => {
    setProfileName(user.name || '');
    setProfileInstitution(user.institution || '');
    setProfileBio(user.bio || '');
    setProfileOrcid(user.orcid || '');
    setProfileLinkedin(user.linkedin || '');
    setProfileSkills(user.skills ? user.skills.join(', ') : '');
    setProfileBankName(user.bankName || '');
    setProfileAccountNo(user.accountNo || user.accountNumber || '');
    setProfileIfscCode(user.ifscCode || user.ifsc || '');
    setProfileUpiId(user.upiId || '');
    setProfileRazorpayMe(user.razorpayMe || '');
    setProfilePaypal(user.paypal || '');
    setProfileAvatar(getAvatarUrl(user.avatar));
    setProfileBanner(user.bannerImage || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200');
    setProfileCountry(user.country || '');
    setProfileGoogleScholar(user.googleScholar || '');
    setProfileGithub(user.github || '');
    setProfileInterests(user.researchInterests ? user.researchInterests.join(', ') : '');
    setProfilePubs(user.publicationsList || []);
    setScholarVerifiedStatus(user.scholarVerifiedStatus || 'Unverified');
    setScholarDetails(user.scholarDetails || null);
  }, [user]);

  // Synchronize Appwrite notifications into localNotifications
  React.useEffect(() => {
    if (notifications && notifications.length > 0) {
      // Map Appwrite notifications to the format used by localNotifications
      const mappedNotifications = notifications
        .filter(n => n.userId === user.id) // Filter notifications for the current active user
        .map(n => ({
          id: n.id,
          title: n.title,
          desc: n.message || n.desc || '',
          time: n.timestamp || n.time || 'Just now',
          unread: n.unread !== undefined ? n.unread : (n.read !== undefined ? !n.read : true),
          type: n.type || 'system'
        }));

      setLocalNotifications(prev => {
        // Filter out any duplicate IDs to prevent rendering items multiple times
        const uniquePrev = prev.filter(p => !mappedNotifications.some(m => m.id === p.id));
        return [...mappedNotifications, ...uniquePrev];
      });
    }
  }, [notifications, user.id]);

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCropperSrc(event.target.result as string);
          setCropScale(1);
          setCropOffset({ x: 0, y: 0 });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCropSave = () => {
    if (cropperSrc) {
      setProfileAvatar(cropperSrc);
      setCropperSrc(null);
    }
  };

  // Sync withdrawals modal with default payout setup when it opens
  React.useEffect(() => {
    if (isWithdrawModalOpen) {
      if (user.bankName) setBankName(user.bankName);
      if (user.accountNo) setAccountNo(user.accountNo);
      if (user.ifscCode) setIfscCode(user.ifscCode);
    }
  }, [isWithdrawModalOpen, user]);

  // Helper to open project edit panel
  const handleOpenEditPanel = (proj: ResearchProject) => {
    setEditingProject(proj);
    setEditTitle(proj.title || '');
    setEditDescription(proj.description || '');
    setEditDuration(proj.duration || '');
    setEditCompensationType(proj.compensationType || 'Negotiable');
    setEditCostAmount(proj.costAmount || '');

    const structure = proj.feeStructure || (proj.compensationType === 'Volunteer' ? 'Unpaid' : (proj.compensationType === 'Negotiable' ? 'Negotiable' : 'Fixed'));
    setEditFeeStructure(structure as any);
    setEditFixedFeeAmount(proj.fixedFeeAmount || (structure === 'Fixed' ? (proj.costAmount || '25000') : '25000'));
    setEditMinFeeAmount(proj.minFeeAmount || (structure === 'Range' ? (proj.costAmount?.split('-')[0]?.trim() || '10000') : '10000'));
    setEditMaxFeeAmount(proj.maxFeeAmount || (structure === 'Range' ? (proj.costAmount?.split('-')[1]?.trim() || '25000') : '25000'));
    setEditHourlyRateAmount(proj.hourlyRateAmount || (structure === 'Hourly' ? (proj.costAmount?.replace('/hour', '') || '1500') : '1500'));

    setEditPaymentMethod((proj.paymentMethod as any) || 'UPI');
    setEditSharePaymentDetails(proj.sharePaymentDetails !== false);
    setEditOwnerUpiId(proj.ownerUpiId || proj.paymentHandle || '');
    setEditBankName(proj.ownerBankDetails?.bankName || '');
    setEditAccountNo(proj.ownerBankDetails?.accountNo || '');
    setEditIfscCode(proj.ownerBankDetails?.ifscCode || '');
    setEditRequiredSkills(proj.requiredSkills ? proj.requiredSkills.join(', ') : '');
    setEditPublicationGoal(proj.publicationGoal || '');

    // Seed slot inputs
    const titles: Record<string, string> = {};
    const fees: Record<string, string> = {};
    const statuses: Record<string, 'Open' | 'Reserved' | 'Joined' | 'Filled'> = {};
    const assigned: Record<string, string> = {};

    proj.slotsDetails?.forEach((slot) => {
      titles[slot.id] = slot.title;
      fees[slot.id] = slot.fee || proj.costAmount || 'Free';
      statuses[slot.id] = slot.status;
      assigned[slot.id] = slot.assignedToName || '';
    });

    setSlotTitleInputs(titles);
    setSlotFeeInputs(fees);
    setSlotStatusInputs(statuses);
    setSlotAssignedToInputs(assigned);
  };

  // Save edits of project details + individual slots + record to history list
  const handleSaveProjectEdits = () => {
    if (!editingProject) return;

    // Validate fees:
    if (editFeeStructure === 'Fixed') {
      const val = parseFloat(editFixedFeeAmount.replace(/[^\d.-]/g, ''));
      if (isNaN(val) || editFixedFeeAmount.trim() === '') {
        toast.error('Please enter a valid Fixed Fee amount');
        return;
      }
      if (val < 0) {
        toast.error('Fixed Fee amount cannot be negative');
        return;
      }
    } else if (editFeeStructure === 'Range') {
      const minVal = parseFloat(editMinFeeAmount.replace(/[^\d.-]/g, ''));
      const maxVal = parseFloat(editMaxFeeAmount.replace(/[^\d.-]/g, ''));
      if (isNaN(minVal) || editMinFeeAmount.trim() === '') {
        toast.error('Please enter a valid Minimum Fee amount');
        return;
      }
      if (isNaN(maxVal) || editMaxFeeAmount.trim() === '') {
        toast.error('Please enter a valid Maximum Fee amount');
        return;
      }
      if (minVal < 0 || maxVal < 0) {
        toast.error('Fee amounts cannot be negative');
        return;
      }
      if (maxVal < minVal) {
        toast.error('Maximum Fee cannot be lower than Minimum Fee');
        return;
      }
    } else if (editFeeStructure === 'Hourly') {
      const val = parseFloat(editHourlyRateAmount.replace(/[^\d.-]/g, ''));
      if (isNaN(val) || editHourlyRateAmount.trim() === '') {
        toast.error('Please enter a valid Hourly Rate amount');
        return;
      }
      if (val < 0) {
        toast.error('Hourly Rate amount cannot be negative');
        return;
      }
    }

    const calculatedCompensationType = editFeeStructure === 'Unpaid' ? 'Volunteer' : (editFeeStructure === 'Negotiable' ? 'Negotiable' : 'Paid Opportunity');
    let calculatedCostAmount: string | undefined = undefined;
    if (editFeeStructure === 'Fixed') {
      calculatedCostAmount = editFixedFeeAmount.trim();
    } else if (editFeeStructure === 'Range') {
      calculatedCostAmount = `${editMinFeeAmount.trim()} - ${editMaxFeeAmount.trim()}`;
    } else if (editFeeStructure === 'Hourly') {
      calculatedCostAmount = `${editHourlyRateAmount.trim()}/hour`;
    }

    const changes: string[] = [];
    if (editingProject.title !== editTitle) changes.push(`Updated title to "${editTitle}"`);
    if (editingProject.description !== editDescription) changes.push('Updated study description details');
    if (editingProject.duration !== editDuration) changes.push(`Adjusted duration to ${editDuration}`);
    if (editingProject.feeStructure !== editFeeStructure) changes.push(`Modified fee structure to ${editFeeStructure}`);
    if (editingProject.publicationGoal !== editPublicationGoal) changes.push(`Redirected target venue goal to ${editPublicationGoal}`);

    // Update individual slots details
    const updatedSlots = editingProject.slotsDetails?.map(slot => {
      const updatedTitle = slotTitleInputs[slot.id] ?? slot.title;
      const updatedFee = slotFeeInputs[slot.id] ?? slot.fee ?? 'Free';
      const updatedStatus = slotStatusInputs[slot.id] ?? slot.status;
      const updatedAssigned = slotAssignedToInputs[slot.id] ?? slot.assignedToName ?? '';

      if (slot.title !== updatedTitle) changes.push(`Slot #${slot.id.split('_').pop()} title edited to "${updatedTitle}"`);
      if (slot.fee !== updatedFee) changes.push(`Slot #${slot.id.split('_').pop()} custom fee modified to "${updatedFee}"`);
      if (slot.status !== updatedStatus) changes.push(`Slot #${slot.id.split('_').pop()} status modified to ${updatedStatus}`);
      if (slot.assignedToName !== updatedAssigned) changes.push(`Slot #${slot.id.split('_').pop()} assigned candidate set to "${updatedAssigned || 'None'}"`);

      return {
        ...slot,
        title: updatedTitle,
        fee: updatedFee,
        status: updatedStatus,
        assignedToName: updatedAssigned || undefined,
      };
    }) || [];

    // Add dynamic slot additions if they added slots (e.g. increase slots number)
    const originalSlotsLength = editingProject.slotsDetails?.length || 0;
    
    // Check other field edits
    if (editingProject.compensationType !== calculatedCompensationType || editingProject.costAmount !== calculatedCostAmount) {
      changes.push(`Updated compensation terms`);
    }

    if (changes.length === 0) {
      setEditingProject(null);
      return;
    }

    const newLog = {
      id: `log_${Date.now()}`,
      timestamp: new Date().toLocaleString('en-IN'),
      authorName: user.name,
      summary: changes.length === 1 ? changes[0] : `Modified ${changes.length} research properties.`,
      changes,
    };

    const updatedProject: ResearchProject = {
      ...editingProject,
      title: editTitle,
      description: editDescription,
      duration: editDuration,
      compensationType: calculatedCompensationType as any,
      costAmount: calculatedCostAmount,
      feeStructure: editFeeStructure,
      fixedFeeAmount: editFixedFeeAmount,
      minFeeAmount: editMinFeeAmount,
      maxFeeAmount: editMaxFeeAmount,
      hourlyRateAmount: editHourlyRateAmount,
      paymentMethod: editPaymentMethod as any,
      sharePaymentDetails: editSharePaymentDetails,
      ownerUpiId: editOwnerUpiId || undefined,
      ownerBankDetails: (editBankName || editAccountNo || editIfscCode) ? {
        bankName: editBankName,
        accountNo: editAccountNo,
        ifscCode: editIfscCode,
      } : undefined,
      publicationGoal: editPublicationGoal,
      requiredSkills: editRequiredSkills.split(',').map(s => s.trim()).filter(Boolean),
      slotsDetails: updatedSlots,
      editHistory: [newLog, ...(editingProject.editHistory || [])],
    };

    onUpdateProject(updatedProject);
    setEditingProject(null);
  };

  // Add an empty collaborator slot helper
  const handleAddNewSlot = () => {
    if (!editingProject) return;
    const nextIndex = (editingProject.slotsDetails?.length || 0) + 1;
    const newSlotId = `${editingProject.id}_slot_added_${Date.now()}`;
    
    // Seed new slot inputs
    setSlotTitleInputs(prev => ({ ...prev, [newSlotId]: `${editingProject.researchArea} Associate #${nextIndex}` }));
    
    setSlotStatusInputs(prev => ({ ...prev, [newSlotId]: 'Open' }));
    setSlotAssignedToInputs(prev => ({ ...prev, [newSlotId]: '' }));

    // Temporarily insert slot so UI maps it
    const temporarySlot = {
      id: newSlotId,
      title: `${editingProject.researchArea} Associate #${nextIndex}`,
      
      status: 'Open' as const,
    };

    setEditingProject(prev => {
      if (!prev) return null;
      return {
        ...prev,
        slotsDetails: [...(prev.slotsDetails || []), temporarySlot],
      };
    });
  };

  // Simulated stats variables
  const researcherProjects = projects.filter(p => p.ownerId === user.id && p.status !== 'DELETED');
  const researcherApplicants = applications.filter(a => researcherProjects.some(p => p.id === a.projectId));
  const collaboratorJoinedCount = applications.filter(a => a.applicantId === user.id && (a.status === 'Approved' || a.status === 'RESERVED' || a.status === 'ACTIVE' || a.status === 'COMPLETED')).length;

  // Wallet calculation variables
  const PI_PROJECT_IDS = researcherProjects.map(p => p.id);
  const piEarningsTransactions = transactions.filter(t => PI_PROJECT_IDS.includes(t.projectId));
  const totalEarnedVolume = piEarningsTransactions.reduce((sum, tx) => sum + (tx.earnings || 0), 0);
  const totalWithdrawnVolume = withdrawals.reduce((sum, w) => sum + (w.amount || 0), 0);
  const walletBalance = totalEarnedVolume - totalWithdrawnVolume;

  // Total global volume
  const totalRevenue = researcherApplicants
    .filter(a => a.paymentStatus === 'Paid')
    .reduce((sum, current) => sum + (current.paymentAmount || 0), 0);
  const platformCut = Math.round(totalRevenue * 0.30);
  const piShare = totalRevenue - platformCut;

  const handleRequestWithdrawal = (e: React.FormEvent) => {
    e.preventDefault();
    if (withdrawAmount <= 0) return;
    if (withdrawAmount > walletBalance) {
      toast.error('Withdrawal request amount exceeds your active wallet balance!');
      return;
    }

    const newWithdrawal = {
      id: `wth_${Date.now()}`,
      amount: withdrawAmount,
      bankName,
      accountNo: accountNo.length > 4 ? `******${accountNo.slice(-4)}` : '******',
      ifsc: ifscCode,
      status: 'Success',
      date: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }),
    };

    onSetWithdrawals(prev => [newWithdrawal, ...prev]);
    setIsWithdrawModalOpen(false);
    setWithdrawAmount(0);
    setBankName('');
    setAccountNo('');
    setIfscCode('');
    setWithdrawSuccessMsg(`Withdrawal of ₹${(newWithdrawal.amount || 0).toLocaleString('en-IN')} to bank ${newWithdrawal.bankName} initiated successfully.`);
    setTimeout(() => setWithdrawSuccessMsg(null), 5000);
  };

  const handleRequestRefund = (txId: string) => {
    onSetTransactions(prev => prev.map(t => t.id === txId ? { ...t, status: 'Refunded' as const } : t));
    toast.success('Refund request logged. Status updated to: Refunded. The 30% platform allocation and 70% share will be reverted.');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateProfile) return;
    setIsSavingProfile(true);
    setProfileSuccessMsg(null);
    try {
      let currentScholarDetails = scholarDetails;
      let currentVerifiedStatus = scholarVerifiedStatus;

      // Automatically run verification if the Google Scholar URL has changed or is set but unverified
      if (profileGoogleScholar && (profileGoogleScholar !== user.googleScholar || scholarVerifiedStatus === 'Unverified' || scholarVerifiedStatus === 'Verification Failed')) {
        try {
          const verifiedDetails = await runScholarVerification(profileGoogleScholar);
          currentScholarDetails = verifiedDetails;
          currentVerifiedStatus = 'Verified Researcher';
        } catch (err: any) {
          toast.error(`Google Scholar URL validation failed: ${err.message || 'The profile could not be verified'}. Only valid, existing, public Google Scholar profiles can be registered.`);
          setIsSavingProfile(false);
          return;
        }
      } else if (!profileGoogleScholar) {
        currentVerifiedStatus = 'Unverified';
        currentScholarDetails = null;
      }

      // UPI format validation
      if (profileUpiId && profileUpiId.trim() !== '') {
        const upiRegex = /^[\w.\-_]+@[\w.\-_]+$/;
        if (!upiRegex.test(profileUpiId.trim())) {
          toast.error("Please enter a valid UPI ID (e.g. username@bank).");
          setIsSavingProfile(false);
          return;
        }
      }

      // Razorpay.me username normalization
      let normalizedRazorpayMe = profileRazorpayMe ? profileRazorpayMe.trim() : '';
      if (normalizedRazorpayMe) {
        normalizedRazorpayMe = normalizedRazorpayMe.replace(/^(https?:\/\/)?(www\.)?/, '');
        normalizedRazorpayMe = normalizedRazorpayMe.replace(/^razorpay\.me\//, '');
        normalizedRazorpayMe = normalizedRazorpayMe.replace(/^@/, '');
        setProfileRazorpayMe(normalizedRazorpayMe);
      }

      const parsedSkills = profileSkills
        ? profileSkills.split(',').map(s => s.trim()).filter(Boolean)
        : [];
      const parsedInterests = profileInterests
        ? profileInterests.split(',').map(s => s.trim()).filter(Boolean)
        : [];

      let finalAvatarUrl = profileAvatar;
      let finalBannerUrl = profileBanner;

      // Upload avatar file if exists as a newly cropped dataurl
      if (profileAvatar && profileAvatar.startsWith('data:')) {
        try {
          const fileToUpload = dataURLtoFile(profileAvatar, `avatar_${user.id || 'usr'}.png`);
          if (fileToUpload) {
            const uploadedUrl = await uploadFileToAppwrite(fileToUpload);
            if (uploadedUrl) {
              finalAvatarUrl = uploadedUrl;
            }
          }
        } catch (uploadErr) {
          console.warn("Avatar upload failed:", uploadErr);
        }
      }

      // Upload banner file if exists as a newly loaded dataurl
      if (profileBanner && profileBanner.startsWith('data:')) {
        try {
          const fileToUpload = dataURLtoFile(profileBanner, `banner_${user.id || 'usr'}.png`);
          if (fileToUpload) {
            const uploadedUrl = await uploadFileToAppwrite(fileToUpload);
            if (uploadedUrl) {
              finalBannerUrl = uploadedUrl;
            }
          }
        } catch (uploadErr) {
          console.warn("Banner upload failed:", uploadErr);
        }
      }

      await onUpdateProfile({
        name: profileName,
        fontColor: profileFontColor,
        institution: profileInstitution,
        bio: profileBio,
        orcid: profileOrcid,
        linkedin: profileLinkedin,
        skills: parsedSkills,
        bankName: profileBankName,
        accountNo: profileAccountNo,
        accountNumber: profileAccountNo,
        ifscCode: profileIfscCode,
        ifsc: profileIfscCode,
        upiId: profileUpiId,
        razorpayMe: normalizedRazorpayMe,
        paypal: profilePaypal,
        preferredPaymentMode: profilePreferredPaymentMode,
        paymentInstructions: profilePaymentInstructions,
        privacySettings: {
          showEmail: privacyShowEmail,
          allowDirectMessages: privacyAllowMessages,
          showScholarBadge: privacyShowScholarBadge,
          publicProfile: privacyPublicProfile,
        },
        avatar: finalAvatarUrl,
        bannerImage: finalBannerUrl,
        country: profileCountry,
        education: profileEducation,
        website: profileWebsite,
        googleScholar: profileGoogleScholar,
        github: profileGithub,
        researchInterests: parsedInterests,
        publicationsList: profilePubs,
        scholarVerifiedStatus: currentVerifiedStatus,
        scholarDetails: currentScholarDetails,
      });
      setProfileSuccessMsg('✓ Changes saved successfully.');
      toast.success('✓ Changes saved successfully.');
      setTimeout(() => setProfileSuccessMsg(null), 6000);
    } catch (err: any) {
      toast.error('Failed to sync profile adjustments: ' + err.message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-6 py-8">
      {/* Dashboard Greetings */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div style={{ backgroundColor: '#faf5f5' }}>
          <span className="text-xs font-bold font-mono text-slate-500 uppercase tracking-widest block mb-1">
            Personalized Hub
          </span>
          <h1 className="font-display font-bold text-2xl tracking-tight text-slate-900">
            Welcome back, {user.name}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {user.email}
          </p>
        </div>


      </div>

      {/* Sub-Tab Navigation Switcher */}
      <div className="flex border-b border-slate-200 mb-6 gap-2 sm:gap-6 font-sans overflow-x-auto scrollbar-none pb-1">
        <button
          onClick={() => setActiveSubTab('metrics')}
          className={`pb-3 font-semibold text-[10px] sm:text-xs tracking-wider uppercase transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap ${
            activeSubTab === 'metrics'
              ? 'border-purple-600 text-purple-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Award className="w-4 h-4" />
          Metrics & Activity
        </button>
        <button
          onClick={() => setActiveSubTab('my_projects')}
          className={`pb-3 font-semibold text-[10px] sm:text-xs tracking-wider uppercase transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap ${
            activeSubTab === 'my_projects'
              ? 'border-purple-600 text-purple-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          My Projects
        </button>
        <button
          onClick={() => setActiveSubTab('profile')}
          className={`pb-3 font-semibold text-[10px] sm:text-xs tracking-wider uppercase transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap ${
            activeSubTab === 'profile'
              ? 'border-purple-600 text-purple-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Settings className="w-4 h-4" />
          Profile & Payments
        </button>
        <button
          onClick={() => setActiveSubTab('messages')}
          className={`pb-3 font-semibold text-[10px] sm:text-xs tracking-wider uppercase transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap ${
            activeSubTab === 'messages'
              ? 'border-purple-600 text-purple-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          Messages
        </button>
        <button
          onClick={() => setActiveSubTab('notifications')}
          className={`pb-3 font-semibold text-[10px] sm:text-xs tracking-wider uppercase transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap ${
            activeSubTab === 'notifications'
              ? 'border-purple-600 text-purple-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Bell className="w-4 h-4 text-purple-500 animate-pulse" />
          Notifications
        </button>
        <button
          onClick={() => setActiveSubTab('applications')}
          className={`pb-3 font-semibold text-[10px] sm:text-xs tracking-wider uppercase transition-all flex items-center gap-2 border-b-2 cursor-pointer whitespace-nowrap ${
            activeSubTab === 'applications'
              ? 'border-purple-600 text-purple-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          Reserve Positions
        </button>
      </div>

      {/* ==================== 1. PROJECT LEAD VIEW ==================== */}
      {activeSubTab === 'metrics' && user.role === 'Researcher' && (
        <div className="flex flex-col gap-6">
          {/* Stats Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-purple-50 to-white p-5 rounded-2xl border border-purple-100 shadow-sm text-left flex flex-col justify-between min-h-[110px] relative overflow-hidden group animate-float">
              <div className="flex flex-col gap-1 z-10">
                <span className="text-[10px] text-purple-500 font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5" /> WALLET BALANCE
                </span>
                <span className="font-display font-black text-2xl text-purple-950">₹{(walletBalance || 0).toLocaleString('en-IN')}</span>
              </div>
              <button
                onClick={() => setIsWithdrawModalOpen(true)}
                disabled={walletBalance <= 0}
                className={`mt-2 py-1 px-3 w-full rounded-lg font-mono font-bold text-[10px] tracking-wider uppercase text-center transition-all cursor-pointer ${
                  walletBalance > 0
                    ? 'bg-purple-600 text-white hover:bg-purple-700 shadow-sm'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                Withdraw Earnings
              </button>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-slate-200/80 shadow-sm text-left flex flex-col justify-between min-h-[110px] animate-float">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> LEAD EARNED VOLUME (70%)
                </span>
                <span className="font-display font-bold text-2xl text-slate-900">₹{(totalEarnedVolume || 0).toLocaleString('en-IN')}</span>
              </div>
              <span className="text-[9px] text-slate-400 font-mono mt-2 block">Net shares of all completed slots</span>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-slate-200/80 shadow-sm text-left flex flex-col justify-between min-h-[110px] animate-float">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1">
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" /> TOTAL WITHDRAWALS
                </span>
                <span className="font-display font-bold text-2xl text-slate-700">₹{(totalWithdrawnVolume || 0).toLocaleString('en-IN')}</span>
              </div>
              <span className="text-[9px] text-slate-400 font-mono mt-2 block">{withdrawals.length} transaction(s) paid out</span>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-slate-200/80 shadow-sm text-left flex flex-col justify-between min-h-[110px] animate-float">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-purple-500" /> ACTIVE SLOTS
                </span>
                <span className="font-display font-bold text-2xl text-slate-900">
                  {researcherProjects.reduce((sum, p) => sum + (p.slotsDetails?.length || 0), 0)} Total
                </span>
              </div>
              <span className="text-[9px] text-slate-400 font-mono mt-2 block">
                {researcherApplicants.filter(a => a.status === 'Approved' || a.status === 'RESERVED' || a.status === 'ACTIVE' || a.status === 'Active' || a.status === 'COMPLETED').length} active collaborators
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {/* Meetings list */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-4">
                  <Calendar className="w-4 h-4 text-purple-500" />
                  <h3 className="font-display font-bold text-sm text-slate-800">Scheduled Synchronizations</h3>
                </div>

                <div className="flex flex-col gap-3">
                  {meetings.map((meet) => (
                    <div key={meet.id} className="p-3 bg-slate-50 border border-slate-200/50 rounded-xl flex flex-col gap-1.5">
                      <span className="text-[9px] font-bold font-mono text-purple-500 uppercase">
                        {meet.date} &bull; {meet.time} ({meet.duration})
                      </span>
                      <h4 className="font-display font-bold text-xs text-slate-800">{meet.title}</h4>
                      <p className="text-[10px] text-slate-400 font-mono truncate">Study: {meet.projectTitle}</p>
                      
                      <a
                        href={meet.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 text-center py-1 bg-white hover:bg-slate-100 text-[10px] font-bold font-mono text-purple-600 rounded border border-purple-200/60 shadow-sm transition-all"
                      >
                        Launch Google Meet
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-150 rounded-xl mt-6">
                <span className="text-[10px] font-bold font-mono text-slate-700 block mb-1">COMPLIANCE LEDGER NOTE</span>
                <p className="text-[10px] text-slate-400 leading-normal font-mono">
                  All coordination and files transferred must respect double-blind peer criteria.
                </p>
              </div>
            </div>
          </div>

          {/* Hosted Research Projects Section Moved to My Projects Subtab */}
          {false && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm mt-6 text-left">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-purple-500" />
                <h3 className="font-display font-bold text-sm text-slate-800">Hosted Studies & Slot Configuration</h3>
              </div>
              <span className="text-[10px] font-mono text-purple-600 font-bold bg-purple-50 px-2.5 py-0.5 rounded">
                SLOT LEVEL PRICING & DELEGATION ACTIVE
              </span>
            </div>

            <div className="flex flex-col gap-6">
              {researcherProjects.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 font-mono">
                  You have not published any research proposals yet. Go to "Publish Project" to host a new study.
                </div>
              ) : (
                researcherProjects.map((proj) => (
                  <div key={proj.id} className="p-5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col gap-4">
                    {/* Project Header details */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-200/60">
                      <div>
                        <span className="text-[9px] font-mono font-bold text-purple-500 uppercase">{proj.researchArea}</span>
                        <h4 className="font-display font-bold text-slate-900 text-sm mt-0.5">{proj.title}</h4>
                        <p className="text-[10px] text-slate-500 mt-0.5 max-w-xl line-clamp-1">{proj.description}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={() => handleOpenEditPanel(proj)}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold font-mono rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm"
                        >
                          <Edit className="w-3.5 h-3.5" /> Edit Study & Slots
                        </button>
                        {onDeleteProject && (
                          <button
                            onClick={() => {
                              setConfirmAction({
                                message: `Are you sure you want to delete the study "${proj.title}"?`,
                                onConfirm: () => {
                                  onDeleteProject(proj.id);
                                }
                              });
                            }}
                            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold font-mono rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Active Slots list for this project */}
                    <div>
                      <span className="text-[9px] font-bold font-mono text-slate-400 uppercase tracking-widest block mb-2">
                        COLLABORATOR SLOT MATRIX ({proj.slotsDetails?.length || 0} TOTAL)
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {proj.slotsDetails?.map((slot) => (
                          <div key={slot.id} className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs text-left flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between items-start gap-1">
                                <span className="font-display font-bold text-xs text-slate-800 line-clamp-1">{slot.title}</span>
                                <span className={`text-[8px] font-bold font-mono px-1.5 py-0.2 rounded ${
                                  slot.status === 'Open' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                                  slot.status === 'Reserved' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                                  'bg-purple-50 text-purple-600 border border-purple-100'
                                }`}>
                                  {slot.status}
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-500 font-mono block mt-1">Terms: {formatCompensation(proj)}</span>
                            </div>
                            <div className="border-t border-slate-100 pt-2 mt-2 flex justify-between items-center text-[10px]">
                              <span className="text-slate-400 font-mono">Assigned To:</span>
                              <span className="font-bold text-slate-700 font-mono truncate max-w-[120px]">
                                {slot.assignedToName || (slot.status === 'Open' ? 'Vacancy' : 'Reserved Slot')}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Revision logs visual bar */}
                    {proj.editHistory && proj.editHistory.length > 0 && (
                      <div className="pt-2">
                        <span className="text-[9px] font-bold font-mono text-slate-400 uppercase tracking-widest block mb-1">
                          STUDY REVISION HISTORY LOGS
                        </span>
                        <div className="bg-white p-3 rounded-lg border border-slate-200/60 max-h-24 overflow-y-auto flex flex-col gap-2">
                          {proj.editHistory.map((history) => (
                            <div key={history.id} className="text-[10px] font-mono text-slate-600 flex justify-between items-start border-b border-slate-100 pb-1.5 last:border-0 last:pb-0">
                              <div className="flex flex-col gap-0.5">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-purple-600">{history.summary}</span>
                                  <span className="text-[8px] text-slate-400 bg-slate-50 px-1 rounded">by {history.authorName}</span>
                                </div>
                                <div className="flex flex-wrap gap-1 mt-0.5">
                                  {history.changes.map((c, cIdx) => (
                                    <span key={cIdx} className="text-[8px] text-slate-400 bg-slate-150 px-1 py-0.2 rounded">
                                      &bull; {c}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <span className="text-slate-400 text-[9px] flex-shrink-0 ml-2">{history.timestamp}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
          )}

          {/* Project Lead Cooperative Earnings Ledger & Wallet Withdrawals */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6 text-left font-sans">
            {/* Earnings ledger (Payment History) */}
            <div className="lg:col-span-2 bg-white rounded-[20px] border border-slate-200 p-6 md:p-8 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 mb-6">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
                    <CreditCard className="w-4 h-4 text-slate-700" />
                  </div>
                  <div>
                    <h3 className="font-display font-extrabold text-base text-slate-900 tracking-tight">Cooperative Payment Ledger</h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">Track escrow earnings, transparent splits, and receipts</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-start sm:self-center flex-wrap">
                  {piEarningsTransactions.length > 0 && (
                    <button
                      onClick={() => {
                        setConfirmAction({
                          message: "Are you sure you want to permanently delete ALL payment ledger records? This action is irreversible.",
                          onConfirm: () => {
                            const piTxIds = piEarningsTransactions.map(t => t.id);
                            onSetTransactions(prev => prev.filter(t => !piTxIds.includes(t.id)));
                          }
                        });
                      }}
                      className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-bold font-mono rounded-lg border border-rose-200 cursor-pointer transition-colors flex items-center gap-1 animate-in fade-in"
                    >
                      <Trash2 className="w-3 h-3" /> Delete All Records
                    </button>
                  )}
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold font-mono bg-slate-50 text-slate-600 border border-slate-200/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse"></span>
                    Escrow Transparency
                  </span>
                </div>
              </div>

              {withdrawSuccessMsg && (
                <div className="mb-6 p-3 bg-emerald-50 border border-emerald-150 rounded-xl text-emerald-800 font-mono text-[11px] flex items-center gap-2 animate-in slide-in-from-top duration-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{withdrawSuccessMsg}</span>
                </div>
              )}

              {piEarningsTransactions.length === 0 ? (
                <div className="py-12 text-center text-slate-400 font-mono text-xs border border-dashed border-slate-150 rounded-2xl bg-slate-50/50">
                  No transactions yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {piEarningsTransactions.map((tx) => {
                    const isRefunded = tx.status === 'Refunded';
                    return (
                      <div 
                        key={tx.id} 
                        className="p-6 bg-white border border-slate-200/80 rounded-[18px] shadow-xs hover:shadow-md hover:border-purple-300 transition-all duration-300 flex flex-col justify-between min-h-[160px] relative group"
                      >
                        {/* Header */}
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 text-left">
                            <h4 className="font-sans font-bold text-[13px] text-slate-800 tracking-tight leading-snug group-hover:text-purple-600 transition-colors">
                              {tx.projectTitle}
                            </h4>
                            <p className="text-[10px] font-mono text-slate-400 mt-1">
                              {tx.invoiceNo} &bull; {tx.date}
                            </p>
                            <p className="text-[9px] text-slate-400 font-mono mt-0.5">Payee: {tx.billingName}</p>
                          </div>

                          {/* Subtle ⋮ Actions Menu */}
                          <div className="relative flex-shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveMenuTxId(activeMenuTxId === tx.id ? null : tx.id);
                              }}
                              className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all cursor-pointer focus:outline-none"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>

                            {activeMenuTxId === tx.id && (
                              <>
                                <div 
                                  className="fixed inset-0 z-10" 
                                  onClick={() => setActiveMenuTxId(null)}
                                />
                                <div className="absolute right-0 mt-1.5 w-44 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 z-20 animate-in fade-in slide-in-from-top-1 duration-150 text-left">
                                  <div className="px-3 py-1 text-[9px] font-bold font-mono text-slate-400 uppercase tracking-wider border-b border-slate-50 mb-1">
                                    Actions
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveInvoiceTx(tx);
                                      setActiveMenuTxId(null);
                                    }}
                                    className="w-full text-left px-3.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-purple-600 font-medium flex items-center gap-2 cursor-pointer transition-colors"
                                  >
                                    <Download className="w-3.5 h-3.5 text-slate-400" />
                                    Download Invoice
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveReceiptTx(tx);
                                      setActiveMenuTxId(null);
                                    }}
                                    className="w-full text-left px-3.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-purple-600 font-medium flex items-center gap-2 cursor-pointer transition-colors"
                                  >
                                    <Download className="w-3.5 h-3.5 text-slate-400" />
                                    Download Receipt
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setConfirmAction({
                                        message: `Are you sure you want to delete this transaction record?`,
                                        onConfirm: () => {
                                          onSetTransactions(prev => prev.filter(t => t.id !== tx.id));
                                          setActiveMenuTxId(null);
                                        }
                                      });
                                    }}
                                    className="w-full text-left px-3.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50/50 font-medium border-t border-slate-50 mt-1 flex items-center gap-2 cursor-pointer transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                    Delete Record
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Info metrics: Fee, Platform Cut, Net Share */}
                        <div className="grid grid-cols-3 gap-2 bg-slate-50/60 p-3 rounded-xl border border-slate-100/60 mt-4 text-left">
                          <div>
                            <span className="text-[8px] font-bold font-mono text-slate-400 block uppercase">Total Fee</span>
                            <span className="font-mono text-[10px] font-semibold text-slate-600 mt-0.5 block">₹{(tx.amount || 0).toLocaleString('en-IN')}</span>
                          </div>
                          <div>
                            <span className="text-[8px] font-bold font-mono text-slate-400 block uppercase">Fee (30%)</span>
                            <span className="font-mono text-[10px] font-semibold text-slate-500 mt-0.5 block">₹{(tx.platformFee || 0).toLocaleString('en-IN')}</span>
                          </div>
                          <div>
                            <span className="text-[8px] font-bold font-mono text-purple-400 block uppercase">Earn (70%)</span>
                            <span className="font-mono text-[10px] font-bold text-emerald-600 mt-0.5 block">₹{(tx.earnings || 0).toLocaleString('en-IN')}</span>
                          </div>
                        </div>

                        {/* Amount & Status Badge */}
                        <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-4">
                          <span className="font-display font-extrabold text-[15px] text-slate-900 font-mono">
                            ₹{(tx.earnings || 0).toLocaleString('en-IN')}
                          </span>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold font-mono border ${
                            isRefunded
                              ? 'bg-rose-50 text-rose-600 border-rose-100'
                              : 'bg-purple-50 text-purple-600 border-purple-100'
                          }`}>
                            {isRefunded ? 'Refunded' : 'Escrowed'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Withdrawals bank ledger */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm font-sans">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-4">
                <Landmark className="w-4 h-4 text-purple-500" />
                <h3 className="font-display font-bold text-sm text-slate-800">Withdrawals History</h3>
              </div>

              <div className="flex flex-col gap-3">
                {withdrawals.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400 font-mono">
                    No withdrawals initiated yet.
                  </div>
                ) : (
                  withdrawals.map((wth) => (
                    <div key={wth.id} className="p-3 bg-slate-50 border border-slate-200/50 rounded-xl flex items-center justify-between gap-3 text-left">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[9px] font-mono font-bold text-slate-400">{wth.date}</span>
                        <span className="font-bold text-xs text-slate-800 font-mono">₹{(wth.amount || 0).toLocaleString('en-IN')}</span>
                        <p className="text-[9px] font-mono text-slate-400">{wth.bankName} &bull; {wth.accountNo}</p>
                      </div>
                      <span className="text-[9px] font-bold font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                        SUCCESS
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 2. RESEARCH COLLABORATOR VIEW ==================== */}
      {activeSubTab === 'metrics' && user.role === 'Collaborator' && (
        <div className="flex flex-col gap-6">
          {/* Stats Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="glass-panel p-5 rounded-2xl border border-slate-200/80 shadow-sm text-left flex flex-col gap-1 animate-float">
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">STUDIES JOINED</span>
              <span className="font-display font-bold text-2xl text-slate-900">{collaboratorJoinedCount} Active</span>
            </div>
            <div className="glass-panel p-5 rounded-2xl border border-slate-200/80 shadow-sm text-left flex flex-col gap-1 animate-float">
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">PENDING APPLICATIONS</span>
              <span className="font-display font-bold text-2xl text-amber-600">
                {applications.filter(a => a.applicantId === user.id && a.status === 'Pending').length} Pending
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {/* My Active Projects (Moved to My Projects Subtab) */}
            {false && (
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-purple-500" />
                  <h3 className="font-display font-bold text-sm text-slate-800">My Active Collaborations</h3>
                </div>
                <span className="text-[10px] font-mono text-slate-400">ACTIVE STUDIES SYNC</span>
              </div>

              <div className="flex flex-col gap-3">
                {applications.filter(a => a.applicantId === user.id).length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400 font-mono">
                    You have not registered for any project slots yet. Browse the marketplace and submit an application!
                  </div>
                ) : (
                  applications
                    .filter(a => a.applicantId === user.id)
                    .map((app) => {
                      const matchedProject = projects.find(p => p.id === app.projectId);
                      const assignedSlot = matchedProject?.slotsDetails?.find(s => s.id === app.slotId);
                      const compensation = formatCompensation(matchedProject);
                      return (
                        <div
                          key={app.id}
                          className="p-4 bg-slate-50 border border-slate-200/50 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                        >
                          <div className="flex items-start gap-3">
                            <div className="p-2.5 bg-white border border-slate-200 rounded-lg text-purple-500 flex items-center justify-center flex-shrink-0">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs text-slate-800">{app.projectTitle}</span>
                                <span className={`text-[9px] font-bold font-mono px-2 py-0.2 rounded border ${
                                  app.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                  app.status === 'Rejected' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                  'bg-amber-50 text-amber-600 border-amber-100'
                                }`}>
                                  {app.status}
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-400 font-mono">
                                Owner: <span className="text-slate-600 font-semibold">{matchedProject?.ownerName || 'Dr. Vance'}</span>
                              </span>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400 font-mono mt-1">
                                {assignedSlot && (
                                  <span className="text-purple-600 font-sans font-bold">Slot: {assignedSlot.title}</span>
                                )}
                                <span>Compensation: {compensation}</span>
                                <span className={`font-semibold ${app.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
                                  Payment: {app.paymentStatus}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            {((app.status === 'Approved' && app.paymentStatus === 'Paid') || app.status === 'ACTIVE' || app.status === 'Active') && matchedProject && (
                              <button
                                onClick={() => onNavigate('explore')}
                                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold font-mono rounded-lg shadow-sm transition-colors cursor-pointer"
                              >
                                Launch Project Room
                              </button>
                            )}

                            {(app.status === 'OWNER_PAYMENT_PENDING' || (app.status === 'Approved' && app.paymentStatus === 'Unpaid')) && (
                              <button
                                onClick={() => {
                                  if (onAcceptCollaboration) onAcceptCollaboration(app.id);
                                }}
                                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-bold font-mono rounded-lg shadow-md hover:shadow-purple-500/20 transition-all cursor-pointer flex items-center gap-1.5"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Accept Offer</span>
                              </button>
                            )}

                            {app.status === 'OWNER_PAYMENT_SUBMITTED' && (
                              <span className="px-3 py-1.5 bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold font-mono rounded-lg">
                                Review Pending
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                )}
              </div>
            </div>
            )}

            {/* Meetings list */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-4">
                  <Calendar className="w-4 h-4 text-purple-500" />
                  <h3 className="font-display font-bold text-sm text-slate-800">My Sync Calendar</h3>
                </div>

                <div className="flex flex-col gap-3">
                  {meetings.map((meet) => (
                    <div key={meet.id} className="p-3 bg-slate-50 border border-slate-200/50 rounded-xl flex flex-col gap-1.5">
                      <span className="text-[9px] font-bold font-mono text-purple-500 uppercase">
                        {meet.date} &bull; {meet.time} ({meet.duration})
                      </span>
                      <h4 className="font-display font-bold text-xs text-slate-800">{meet.title}</h4>
                      <p className="text-[10px] text-slate-400 font-mono truncate">Study: {meet.projectTitle}</p>
                      
                      <a
                        href={meet.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 text-center py-1 bg-white hover:bg-slate-100 text-[10px] font-bold font-mono text-purple-600 rounded border border-purple-200/60 shadow-sm transition-all"
                      >
                        Launch Google Meet
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3.5 bg-purple-50/50 border border-purple-100/60 rounded-xl mt-6">
                <div className="flex items-center gap-1 text-purple-800 mb-1">
                  <Info className="w-4 h-4 text-purple-600" />
                  <span className="font-display font-bold text-[10px]">AUTHORS REVISION CUE</span>
                </div>
                <p className="text-[10px] text-slate-600 leading-normal">
                  You can complete milestone checklists directly from your active collaborations dashboard to sync updates.
                </p>
              </div>
            </div>
          </div>

          {/* Collaborator Wallet & Billing Ledger */}
          <div className="bg-white rounded-[20px] border border-slate-200 p-6 md:p-8 shadow-xs mt-6 text-left font-sans">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 mb-6">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
                  <CreditCard className="w-4 h-4 text-slate-700" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-base text-slate-900 tracking-tight">My Wallet & Support Ledger</h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">Review your support deposits, tax invoices, receipts, and refund requests</p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-start sm:self-center flex-wrap">
                {transactions.length > 0 && (
                  <button
                    onClick={() => {
                      setConfirmAction({
                        message: "Are you sure you want to permanently delete ALL wallet and support ledger records? This action is irreversible.",
                        onConfirm: () => {
                          onSetTransactions([]);
                        }
                      });
                    }}
                    className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-bold font-mono rounded-lg border border-rose-200 cursor-pointer transition-colors flex items-center gap-1 animate-in fade-in"
                  >
                    <Trash2 className="w-3 h-3" /> Delete All Records
                  </button>
                )}
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold font-mono bg-slate-50 text-slate-600 border border-slate-200/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse"></span>
                  Secure Escrow
                </span>
              </div>
            </div>

            {transactions.length === 0 ? (
              <div className="py-12 text-center text-slate-400 font-mono text-xs border border-dashed border-slate-150 rounded-2xl bg-slate-50/50">
                No transactions yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {transactions.map((tx) => {
                  const isRefunded = tx.status === 'Refunded';
                  return (
                    <div 
                      key={tx.id} 
                      className="p-6 bg-white border border-slate-200/80 rounded-[18px] shadow-xs hover:shadow-md hover:border-purple-300 transition-all duration-300 flex flex-col justify-between min-h-[160px] relative group"
                    >
                      {/* Header: Title and Actions */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 text-left">
                          <h4 className="font-sans font-bold text-[13px] text-slate-800 tracking-tight leading-snug group-hover:text-purple-600 transition-colors">
                            {tx.projectTitle}
                          </h4>
                          <p className="text-[10px] font-mono text-slate-400 mt-1">
                            {tx.invoiceNo} &bull; {tx.date}
                          </p>
                        </div>

                        {/* Subtle ⋮ Actions Menu */}
                        <div className="relative flex-shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuTxId(activeMenuTxId === tx.id ? null : tx.id);
                            }}
                            className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all cursor-pointer focus:outline-none"
                            id={`actions-menu-${tx.id}`}
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {activeMenuTxId === tx.id && (
                            <>
                              <div 
                                className="fixed inset-0 z-10" 
                                onClick={() => setActiveMenuTxId(null)}
                              />
                              <div className="absolute right-0 mt-1.5 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 z-20 animate-in fade-in slide-in-from-top-1 duration-150 text-left">
                                <div className="px-3 py-1 text-[9px] font-bold font-mono text-slate-400 uppercase tracking-wider border-b border-slate-50 mb-1">
                                  Actions
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveInvoiceTx(tx);
                                    setActiveMenuTxId(null);
                                  }}
                                  className="w-full text-left px-3.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-purple-600 font-medium flex items-center gap-2 cursor-pointer transition-colors"
                                  id={`invoice-btn-${tx.id}`}
                                >
                                  <Download className="w-3.5 h-3.5 text-slate-400" />
                                  Download Invoice
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveReceiptTx(tx);
                                    setActiveMenuTxId(null);
                                  }}
                                  className="w-full text-left px-3.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-purple-600 font-medium flex items-center gap-2 cursor-pointer transition-colors"
                                  id={`receipt-btn-${tx.id}`}
                                >
                                  <Download className="w-3.5 h-3.5 text-slate-400" />
                                  Download Receipt
                                </button>
                                {tx.status !== 'Refunded' ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      handleRequestRefund(tx.id);
                                      setActiveMenuTxId(null);
                                    }}
                                    className="w-full text-left px-3.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50/50 font-medium border-t border-slate-50 mt-1 flex items-center gap-2 cursor-pointer transition-colors"
                                    id={`refund-btn-${tx.id}`}
                                  >
                                    <XCircle className="w-3.5 h-3.5 text-rose-400" />
                                    Request Refund
                                  </button>
                                ) : (
                                  <div className="px-3.5 py-1.5 text-xs text-slate-400 font-medium italic border-t border-slate-50 mt-1 flex items-center gap-2 select-none">
                                    <Check className="w-3.5 h-3.5 text-slate-300" />
                                    Refunded
                                  </div>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setConfirmAction({
                                      message: `Are you sure you want to delete this transaction record?`,
                                      onConfirm: () => {
                                        onSetTransactions(prev => prev.filter(t => t.id !== tx.id));
                                        setActiveMenuTxId(null);
                                      }
                                    });
                                  }}
                                  className="w-full text-left px-3.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50/50 font-medium border-t border-slate-50 mt-1 flex items-center gap-2 cursor-pointer transition-colors"
                                  id={`delete-tx-btn-${tx.id}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                  Delete Record
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Footer: Amount and Status */}
                      <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-4">
                        <span className="font-display font-extrabold text-[15px] text-slate-900 font-mono">
                          ₹{(tx.amount || 0).toLocaleString('en-IN')}
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold font-mono border ${
                          isRefunded
                            ? 'bg-rose-50 text-rose-600 border-rose-100'
                            : 'bg-purple-50 text-purple-600 border-purple-100'
                        }`}>
                          {isRefunded ? 'Refunded' : 'Escrowed'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 3. SYSTEM ADMINISTRATOR VIEW ==================== */}
      {activeSubTab === 'metrics' && user.role === 'Admin' && (
        <div className="flex flex-col gap-6">
          {/* Stats Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel p-5 rounded-2xl border border-slate-200/80 shadow-sm text-left flex flex-col gap-1 animate-float">
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">PENDING VERIFICATIONS</span>
              <span className="font-display font-bold text-2xl text-amber-600">
                {projects.filter(p => p.adminStatus === 'Pending' || !p.adminStatus).length} Proposals
              </span>
            </div>
            <div className="glass-panel p-5 rounded-2xl border border-slate-200/80 shadow-sm text-left flex flex-col gap-1 animate-float">
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">TOTAL PLATFORM REVENUE</span>
              <span className="font-display font-bold text-2xl text-emerald-600">₹{Math.round(totalRevenue * 1.5).toLocaleString('en-IN')}</span>
            </div>
            <div className="glass-panel p-5 rounded-2xl border border-slate-200/80 shadow-sm text-left flex flex-col gap-1 animate-float">
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">PLATFORM COMMISSIONS (30%)</span>
              <span className="font-display font-bold text-2xl text-purple-600">₹{Math.round(totalRevenue * 1.5 * 0.3).toLocaleString('en-IN')}</span>
            </div>
            <div className="glass-panel p-5 rounded-2xl border border-slate-200/80 shadow-sm text-left flex flex-col gap-1 animate-float">
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">VERIFIED SCHOLARS</span>
              <span className="font-display font-bold text-2xl text-indigo-600">2,415 Active</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Pending proposals queue */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-500" />
                  <h3 className="font-display font-bold text-sm text-slate-800">Pending Research Proposals Review</h3>
                </div>
                <span className="text-[10px] font-mono text-slate-400">ADMINISTRATIVE CLEARANCE VETO</span>
              </div>

              <div className="flex flex-col gap-3">
                {projects.filter(p => p.adminStatus === 'Pending' || !p.adminStatus).length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400 font-mono text-slate-400">
                    No pending research proposals require review.
                  </div>
                ) : (
                  projects.filter(p => p.adminStatus === 'Pending' || !p.adminStatus).map((proj) => {
                    const status = proj.adminStatus || 'Pending';
                    return (
                      <div
                        key={proj.id}
                        className="p-4 bg-slate-50 border border-slate-200/50 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={proj.ownerAvatar}
                            alt={proj.ownerName}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-slate-800">{proj.title}</span>
                              <span className={`text-[9px] font-bold font-mono px-2 py-0.2 rounded border ${
                                status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                status === 'Rejected' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                'bg-amber-50 text-amber-600 border-amber-100'
                              }`}>
                                {status}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400 font-mono">
                              Lead: <span className="text-slate-600 font-semibold">{proj.ownerName}</span> &bull; Area: {proj.researchArea}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                              {proj.compensationType === 'Paid Opportunity' || (proj.feeStructure && proj.feeStructure !== 'Unpaid' && proj.feeStructure !== 'Negotiable') ? 'Fee Range' : 'Collaboration Terms'}: {formatCompensation(proj)}
                            </span>
                          </div>
                        </div>

                        {status === 'Pending' && (
                          <div className="flex sm:flex-col gap-2 flex-shrink-0">
                            <button
                              onClick={() => onApproveProjectByAdmin(proj.id)}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold font-mono rounded-lg shadow-sm transition-colors cursor-pointer flex items-center justify-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Approve Listing
                            </button>
                            <button
                              onClick={() => onRejectProjectByAdmin(proj.id)}
                              className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-bold font-mono rounded-lg border border-rose-100 transition-colors cursor-pointer flex items-center justify-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Reject Listing
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Quick configuration parameters */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-4">
                  <ShieldAlert className="w-4 h-4 text-purple-500" />
                  <h3 className="font-display font-bold text-sm text-slate-800">Admin Controls</h3>
                </div>

                <div className="flex flex-col gap-3.5">
                  <div className="p-3 bg-slate-50 border border-slate-200/50 rounded-xl">
                    <span className="text-[9px] font-bold font-mono text-slate-400 block uppercase">COMMISSION RATE</span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="font-bold text-xs text-slate-800">30.00% Standard Fee</span>
                      <span className="text-[10px] text-purple-600 font-mono font-bold uppercase bg-purple-50 px-2 py-0.5 rounded">LOCKED</span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200/50 rounded-xl">
                    <span className="text-[9px] font-bold font-mono text-slate-400 block uppercase">SYSTEM DOUBLE-BLIND ASSAY</span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="font-bold text-xs text-slate-800">Double-Blind active</span>
                      <span className="text-[10px] text-emerald-600 font-mono font-bold uppercase bg-emerald-50 px-2 py-0.5 rounded">ACTIVE</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl mt-6">
                <span className="text-[10px] font-bold font-mono text-amber-700 block mb-1">COPE REGULATORY COVENANTS</span>
                <p className="text-[10px] text-amber-600 leading-normal">
                  All rejected proposals receive automatic regulatory logs detailing criteria discrepancies regarding ethical oversight.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 4. MY PROJECTS HUB (RESEARCHER & ADMIN) ==================== */}
      {activeSubTab === 'my_projects' && (user.role === 'Researcher' || user.role === 'Admin') && (
        <div className="flex flex-col gap-6 text-left font-sans animate-in fade-in duration-200">
          {/* Header Card / Explanation */}
          <div className="bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border border-purple-100 p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-lg text-slate-950">My Proposals &amp; Projects Hub</h2>
              <p className="text-xs text-slate-500 mt-1">
                Configure your collaborator slot matrix, manage study descriptions, publish new research opportunities, and review edits log.
              </p>
            </div>
            <button
              onClick={() => onNavigate('publish')}
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold font-mono rounded-xl shadow-md shadow-purple-500/15 hover:shadow-purple-500/30 transition-all cursor-pointer flex items-center gap-2 flex-shrink-0"
            >
              <Plus className="w-4 h-4" /> Publish New Study
            </button>
          </div>

          {/* Hosted Research Projects & Slot Configuration Section */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm text-left">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-purple-500" />
                <h3 className="font-display font-bold text-sm text-slate-800">My Proposals</h3>
              </div>
              <div className="flex items-center gap-3">
                {researcherProjects.length > 0 && onDeleteProject && (
                  <button
                    onClick={() => {
                      setConfirmAction({
                        message: "Are you sure you want to permanently delete ALL of your published research proposals? This action is irreversible.",
                        onConfirm: () => {
                          researcherProjects.forEach(proj => onDeleteProject(proj.id));
                        }
                      });
                    }}
                    className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-bold font-mono rounded-lg border border-rose-200 cursor-pointer transition-colors flex items-center gap-1 animate-in fade-in"
                  >
                    <Trash2 className="w-3 h-3" /> Delete All Proposals
                  </button>
                )}
                <span className="text-[10px] font-mono text-purple-600 font-bold bg-purple-50 px-2.5 py-0.5 rounded">
                  SLOT LEVEL PRICING & DELEGATION ACTIVE
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-6">
              {researcherProjects.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400 font-mono">
                  You have not published any research proposals yet. Go to "Publish Project" to submit a new proposal.
                </div>
              ) : (
                researcherProjects.map((proj) => (
                  <div key={proj.id} className="p-5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col gap-4">
                    {/* Project Header details */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-200/60">
                      <div>
                        <span className="text-[9px] font-mono font-bold text-purple-500 uppercase">{proj.researchArea}</span>
                        <h4 className="font-display font-bold text-slate-900 text-sm mt-0.5">{proj.title}</h4>
                        <p className="text-[10px] text-slate-500 mt-0.5 max-w-xl line-clamp-1">{proj.description}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                        <button
                          onClick={() => handleOpenEditPanel(proj)}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold font-mono rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm"
                        >
                          <Edit className="w-3.5 h-3.5" /> Edit Proposal
                        </button>
                        {onDeleteProject && (
                          <button
                            onClick={() => {
                              setConfirmAction({
                                message: `Are you sure you want to permanently delete the proposal "${proj.title}"?`,
                                onConfirm: () => {
                                  onDeleteProject(proj.id);
                                }
                              });
                            }}
                            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold font-mono rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete Proposal
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Active Slots list for this project */}
                    <div>
                      <span className="text-[9px] font-bold font-mono text-slate-400 uppercase tracking-widest block mb-2">
                        COLLABORATOR SLOT MATRIX ({proj.slotsDetails?.length || 0} TOTAL)
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {proj.slotsDetails?.map((slot) => {
                          const matchedApp = applications.find(a => a.slotId === slot.id && a.status === 'Approved');
                          return (
                            <div key={slot.id} className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs text-left flex flex-col justify-between">
                              <div>
                                <div className="flex justify-between items-start gap-1">
                                  <span className="font-display font-bold text-xs text-slate-800 line-clamp-1">{slot.title}</span>
                                  <span className={`text-[8px] font-bold font-mono px-1.5 py-0.2 rounded ${
                                    slot.status === 'Open' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                    slot.status === 'Reserved' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                    'bg-purple-50 text-purple-600 border border-purple-100'
                                  }`}>
                                    {slot.status}
                                  </span>
                                </div>
                                <span className="text-[10px] text-slate-500 font-mono block mt-1">Terms: {formatCompensation(proj)}</span>
                              </div>
                              <div className="border-t border-slate-100 pt-2 mt-2 flex justify-between items-center text-[10px]">
                                <span className="text-slate-400 font-mono">Assigned To:</span>
                                <span className="font-bold text-slate-700 font-mono truncate max-w-[120px]">
                                  {slot.assignedToName || (slot.status === 'Open' ? 'Vacancy' : 'Reserved Slot')}
                                </span>
                              </div>

                              {/* Two-Step Escrow Status for Researchers */}
                              {matchedApp && (
                                <div className="border-t border-slate-100 pt-2 mt-2">
                                  <div className="flex justify-between items-center text-[8.5px] font-mono text-slate-400 mb-1">
                                    <span>Deposit Escrow:</span>
                                    <span className="font-bold text-purple-600">
                                      {matchedApp.step1Status === 'Paid' && matchedApp.step2Status === 'Paid' ? '100% Fully Paid' :
                                       matchedApp.step1Status === 'Paid' ? 'initial deposit Verified' : '0% Funded'}
                                    </span>
                                  </div>
                                  <div className="flex gap-1 h-1 bg-slate-200 rounded-full overflow-hidden mb-1.5">
                                    <div 
                                      className={`flex-1 h-full transition-all duration-300 ${
                                        matchedApp.step1Status === 'Paid' ? 'bg-emerald-500' : 'bg-slate-300'
                                      }`} 
                                    />
                                    <div 
                                      className={`flex-1 h-full transition-all duration-300 ${
                                        matchedApp.step2Status === 'Paid' ? 'bg-indigo-500' : 'bg-slate-300'
                                      }`} 
                                    />
                                  </div>
                                  <div className="flex justify-between items-center text-[8px] font-mono text-slate-400">
                                    <span className={matchedApp.step1Status === 'Paid' ? 'text-emerald-600 font-bold' : ''}>
                                      Deposit: {matchedApp.step1Status === 'Paid' ? '✓' : '✗'}
                                    </span>
                                    <span className={matchedApp.step2Status === 'Paid' ? 'text-indigo-600 font-bold' : ''}>
                                       Support: {matchedApp.step2Status === 'Paid' ? '✓' : '✗'}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Revision logs visual bar */}
                    {proj.editHistory && proj.editHistory.length > 0 && (
                      <div className="pt-2">
                        <span className="text-[9px] font-bold font-mono text-slate-400 uppercase tracking-widest block mb-1">
                          STUDY REVISION HISTORY LOGS
                        </span>
                        <div className="bg-white p-3 rounded-lg border border-slate-200/60 max-h-24 overflow-y-auto flex flex-col gap-2">
                          {proj.editHistory.map((history) => (
                            <div key={history.id} className="text-[10px] font-mono text-slate-600 flex justify-between items-start border-b border-slate-100 pb-1.5 last:border-0 last:pb-0">
                              <div className="flex flex-col gap-0.5">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-purple-600">{history.summary}</span>
                                  <span className="text-[8px] text-slate-400 bg-slate-50 px-1 rounded">by {history.authorName}</span>
                                </div>
                                <div className="flex flex-wrap gap-1 mt-0.5">
                                  {history.changes.map((c, cIdx) => (
                                    <span key={cIdx} className="text-[8px] text-slate-400 bg-slate-150 px-1 py-0.2 rounded">
                                      &bull; {c}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <span className="text-slate-400 text-[9px] flex-shrink-0 ml-2">{history.timestamp}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* ==================== SAVED PROPOSALS SECTION ==================== */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm text-left mt-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-purple-500 fill-purple-100" />
                <h3 className="font-display font-bold text-sm text-slate-800">Saved Proposals &amp; Bookmarks</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                {projects.filter(p => (user.savedProjects || []).includes(p.id)).length} STUDY(S) SAVED
              </span>
            </div>

            {projects.filter(p => (user.savedProjects || []).includes(p.id)).length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400 font-mono">
                No bookmarked proposals yet. Explore studies in the marketplace and click the bookmark icon to save them.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {projects.filter(p => (user.savedProjects || []).includes(p.id)).map((proj) => (
                  <div
                    key={proj.id}
                    className="bg-slate-50 rounded-xl border border-slate-200 p-4 flex flex-col justify-between hover:border-purple-300 transition-all duration-200 group"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-1">
                        <span className="text-[9px] font-mono font-bold text-purple-500 uppercase">{proj.researchArea}</span>
                        <button
                          onClick={async (e) => {
                            e.stopPropagation();
                            if (onUpdateProfile) {
                              const updatedSaved = (user.savedProjects || []).filter(id => id !== proj.id);
                              await onUpdateProfile({ savedProjects: updatedSaved });
                            }
                          }}
                          className="text-slate-400 hover:text-rose-500 transition-colors p-1"
                          title="Remove Bookmark"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h4 className="font-display font-bold text-slate-900 text-xs mt-1 group-hover:text-purple-600 transition-colors">{proj.title}</h4>
                      <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{proj.description}</p>
                      
                      <div className="flex items-center gap-2 mt-3">
                        <img
                          src={getAvatarUrl(proj.ownerAvatar)}
                          alt={proj.ownerName}
                          className="w-5 h-5 rounded-full object-cover border border-slate-200"
                        />
                        <span className="text-[9px] font-mono text-slate-500">{proj.ownerName}</span>
                      </div>
                    </div>

                    <div className="border-t border-slate-200/60 pt-3 mt-4 flex items-center justify-between">
                      <span className="text-[10px] font-mono text-slate-600 font-bold">{formatCompensation(proj)}</span>
                      <button
                        onClick={() => onNavigate('explore')}
                        className="px-2.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-[9px] font-bold font-mono rounded-lg transition-colors cursor-pointer"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 5. MY PROJECTS HUB (COLLABORATOR) ==================== */}
      {activeSubTab === 'my_projects' && user.role === 'Collaborator' && (
        <div className="flex flex-col gap-6 text-left font-sans animate-in fade-in duration-200">
          {/* Header Card / Explanation */}
          <div className="bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border border-purple-100 p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-lg text-slate-950">My Project Rooms &amp; Collaborations</h2>
              <p className="text-xs text-slate-500 mt-1">
                Access your accepted research studies, finalize active seat bookings, and connect directly with Project Leads.
              </p>
            </div>
            <button
              onClick={() => onNavigate('explore')}
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold font-mono rounded-xl shadow-md shadow-purple-500/15 hover:shadow-purple-500/30 transition-all cursor-pointer flex items-center gap-2 flex-shrink-0"
            >
              Explore Research Projects
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-500" />
                <h3 className="font-display font-bold text-sm text-slate-800">My Active Collaborations</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">ACTIVE STUDIES SYNC</span>
            </div>

            <div className="flex flex-col gap-3">
              {applications.filter(a => a.applicantId === user.id).length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400 font-mono">
                  You have not registered for any project slots yet. Browse the marketplace and submit an application!
                </div>
              ) : (
                applications
                  .filter(a => a.applicantId === user.id)
                  .map((app) => {
                    const matchedProject = projects.find(p => p.id === app.projectId);
                    const assignedSlot = matchedProject?.slotsDetails?.find(s => s.id === app.slotId);
                    const compensation = matchedProject?.compensationType || 'Negotiable';
                    return (
                      <div
                        key={app.id}
                        className="p-4 bg-slate-50 border border-slate-200/50 rounded-xl flex flex-col gap-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <div className="p-2.5 bg-white border border-slate-200 rounded-lg text-purple-500 flex items-center justify-center flex-shrink-0">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs text-slate-800">{app.projectTitle}</span>
                                <span className={`text-[9px] font-bold font-mono px-2 py-0.2 rounded border ${
                                  app.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                  app.status === 'Rejected' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                  'bg-amber-50 text-amber-600 border-amber-100'
                                }`}>
                                  {app.status}
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-400 font-mono">
                                Owner: <span className="text-slate-600 font-semibold">{matchedProject?.ownerName || 'Dr. Vance'}</span>
                              </span>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400 font-mono mt-1">
                                {assignedSlot && (
                                  <span className="text-purple-600 font-sans font-bold">Slot: {assignedSlot.title}</span>
                                )}
                                <span>Compensation: {compensation}</span>
                                <span className={`font-semibold ${app.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
                                  Payment: {app.paymentStatus}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            {app.status === 'Approved' && app.paymentStatus === 'Paid' && matchedProject && (
                              <button
                                onClick={() => onNavigate('explore')}
                                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold font-mono rounded-lg shadow-sm transition-colors cursor-pointer"
                              >
                                Launch Project Room
                              </button>
                            )}

                            {app.status === 'Approved' && app.paymentStatus === 'Unpaid' && (
                              <button
                                onClick={() => {
                                  if (onAcceptCollaboration) onAcceptCollaboration(app.id);
                                }}
                                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-bold font-mono rounded-lg shadow-md hover:shadow-purple-500/20 transition-all cursor-pointer flex items-center gap-1.5"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Accept Offer</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Visually Stunning Two-Step Payment Progress Indicator for Collaborators */}
                        {app.status === 'Approved' && (
                          <div className="pt-3 border-t border-slate-200/60 flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[9.5px] font-bold font-mono text-slate-500 uppercase tracking-wider">
                                Two-Step Escrow Status
                              </span>
                              <span className="text-[10px] font-bold font-mono text-purple-600">
                                {app.step1Status === 'Paid' && app.step2Status === 'Paid' ? '100% Fully Funded' :
                                 app.step1Status === 'Paid' ? 'initial deposit Verified (Step 2 Unlocked)' : '0% Funded'}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              {/* Step 1 Progress Segment */}
                              <div className="flex flex-col gap-1">
                                <div className="h-2 rounded bg-slate-200 overflow-hidden relative shadow-xs">
                                  <div 
                                    className={`absolute left-0 top-0 h-full transition-all duration-500 ${
                                      app.step1Status === 'Paid' ? 'bg-emerald-500' : 'bg-slate-300'
                                    }`}
                                    style={{ width: app.step1Status === 'Paid' ? '100%' : '0%' }}
                                  />
                                </div>
                                <div className="flex items-center justify-between font-mono text-[9px]">
                                  <span className={app.step1Status === 'Paid' ? 'text-emerald-600 font-bold' : 'text-slate-400'}>
                                    Step 1: initial deposit {app.step1Status === 'Paid' ? '✓' : ''}
                                  </span>
                                  <span className="text-slate-600 font-semibold">N/A</span>
                                </div>
                              </div>

                              {/* Step 2 Progress Segment */}
                              <div className="flex flex-col gap-1">
                                <div className="h-2 rounded bg-slate-200 overflow-hidden relative shadow-xs">
                                  <div 
                                    className={`absolute left-0 top-0 h-full transition-all duration-500 ${
                                      app.step2Status === 'Paid' ? 'bg-indigo-500' : 'bg-slate-300'
                                    }`}
                                    style={{ width: app.step2Status === 'Paid' ? '100%' : '0%' }}
                                  />
                                </div>
                                <div className="flex items-center justify-between font-mono text-[9px]">
                                  <span className={app.step2Status === 'Paid' ? 'text-indigo-600 font-bold' : 'text-slate-400'}>
                                    Step 2:  Project Support {app.step2Status === 'Paid' ? '✓' : ''}
                                  </span>
                                  <span className="text-slate-600 font-semibold">N/A</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
              )}
            </div>
          </div>

          {/* ==================== SAVED PROPOSALS SECTION ==================== */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm text-left mt-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-purple-500 fill-purple-100" />
                <h3 className="font-display font-bold text-sm text-slate-800">Saved Proposals &amp; Bookmarks</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                {projects.filter(p => (user.savedProjects || []).includes(p.id)).length} STUDY(S) SAVED
              </span>
            </div>

            {projects.filter(p => (user.savedProjects || []).includes(p.id)).length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400 font-mono">
                No bookmarked proposals yet. Explore studies in the marketplace and click the bookmark icon to save them.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {projects.filter(p => (user.savedProjects || []).includes(p.id)).map((proj) => (
                  <div
                    key={proj.id}
                    className="bg-slate-50 rounded-xl border border-slate-200 p-4 flex flex-col justify-between hover:border-purple-300 transition-all duration-200 group"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-1">
                        <span className="text-[9px] font-mono font-bold text-purple-500 uppercase">{proj.researchArea}</span>
                        <button
                          onClick={async (e) => {
                            e.stopPropagation();
                            if (onUpdateProfile) {
                              const updatedSaved = (user.savedProjects || []).filter(id => id !== proj.id);
                              await onUpdateProfile({ savedProjects: updatedSaved });
                            }
                          }}
                          className="text-slate-400 hover:text-rose-500 transition-colors p-1"
                          title="Remove Bookmark"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h4 className="font-display font-bold text-slate-900 text-xs mt-1 group-hover:text-purple-600 transition-colors">{proj.title}</h4>
                      <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{proj.description}</p>
                      
                      <div className="flex items-center gap-2 mt-3">
                        <img
                          src={getAvatarUrl(proj.ownerAvatar)}
                          alt={proj.ownerName}
                          className="w-5 h-5 rounded-full object-cover border border-slate-200"
                        />
                        <span className="text-[9px] font-mono text-slate-500">{proj.ownerName}</span>
                      </div>
                    </div>

                    <div className="border-t border-slate-200/60 pt-3 mt-4 flex items-center justify-between">
                      <span className="text-[10px] font-mono text-slate-600 font-bold">{formatCompensation(proj)}</span>
                      <button
                        onClick={() => onNavigate('explore')}
                        className="px-2.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-[9px] font-bold font-mono rounded-lg transition-colors cursor-pointer"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {(activeSubTab === 'profile' || activeSubTab === 'payments') && (
        <div className="space-y-8 max-w-6xl mx-auto font-sans text-left animate-in fade-in duration-300 pb-12" id="profile-payments-hub">
          
          {/* Top Sub-Navigation Header: Apple x Linear Segmented Control */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center gap-1.5 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/60 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setProfileViewMode('profile')}
                className={`flex-1 sm:flex-initial px-6 py-2.5 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  profileViewMode === 'profile'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <User className="w-4 h-4 text-purple-600" />
                <span>Profile & Identity</span>
              </button>
              <button
                type="button"
                onClick={() => setProfileViewMode('payments')}
                className={`flex-1 sm:flex-initial px-6 py-2.5 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  profileViewMode === 'payments'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <CreditCard className="w-4 h-4 text-purple-600" />
                <span>Payments & Billing</span>
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 font-mono self-end sm:self-center">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Celesté Verified Account</span>
            </div>
          </div>

          {/* ======================================================== */}
          {/* VIEW 1: PROFILE PAGE                                    */}
          {/* ======================================================== */}
          {profileViewMode === 'profile' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              
              {/* SECTION 1: PROFILE HEADER & IDENTITY CARD */}
              <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm relative">
                {/* Banner */}
                <div className="h-44 bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 relative">
                  {profileBanner && (
                    <img
                      src={profileBanner}
                      alt="Profile Banner"
                      className="w-full h-full object-cover opacity-50"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                  <label className="absolute top-4 right-4 bg-slate-900/60 hover:bg-slate-900/80 backdrop-blur-md text-white text-xs font-semibold font-mono px-3 py-1.5 rounded-xl border border-white/20 cursor-pointer transition-all flex items-center gap-2">
                    <Image className="w-3.5 h-3.5" />
                    <span>Change Cover</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            if (reader.result) setProfileBanner(reader.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                </div>

                {/* Avatar & Header Info */}
                <div className="px-8 pb-8 pt-0 relative flex flex-col md:flex-row items-center md:items-end justify-between gap-6 -mt-16">
                  <div className="flex flex-col md:flex-row items-center md:items-end gap-6 text-center md:text-left">
                    <div className="relative group w-32 h-32 rounded-3xl border-4 border-white overflow-hidden bg-slate-100 shadow-xl flex-shrink-0">
                      <img
                        src={getAvatarUrl(profileAvatar || user.avatar || '')}
                        alt="User Avatar"
                        className="w-full h-full object-cover"
                      />
                      <label className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white cursor-pointer transition-opacity text-xs font-mono">
                        <Upload className="w-5 h-5 mb-1" />
                        <span>Upload Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                if (reader.result) setProfileAvatar(reader.result as string);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                    </div>

                    <div className="flex flex-col gap-1.5 pb-1">
                      <div className="flex flex-wrap items-center gap-3 justify-center md:justify-start">
                        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight transition-colors text-white mt-3" style={{ color: 'black', marginTop: '12px' }}>
                          {profileName || user.name}
                        </h2>
                        {scholarVerifiedStatus === 'Verified Researcher' ? (
                          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full border border-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Verified Researcher
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              if (profileGoogleScholar) {
                                runScholarVerification(profileGoogleScholar);
                              } else {
                                toast.info('Please enter your Google Scholar Profile URL below to verify.');
                              }
                            }}
                            className="inline-flex items-center gap-1 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1 rounded-full border border-amber-200 transition-colors cursor-pointer"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" /> Verify Scholar
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 font-mono">{user.email}</p>
                      <p className="text-xs font-bold text-purple-700 mt-0.5">{profileInstitution || user.institution || 'Not provided'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="bg-slate-900 text-white px-4 py-2 rounded-2xl text-xs font-bold font-mono tracking-wider uppercase border border-slate-800 shadow-sm flex items-center gap-2">
                      <Crown className="w-3.5 h-3.5 text-amber-400" />
                      <span>{user.membershipType || user.subscriptionTier || 'Explorer Tier'}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Alert Toast Banner if saved */}
              {profileSuccessMsg && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-6 py-4 rounded-3xl flex items-center gap-3 text-xs font-semibold shadow-sm animate-in fade-in">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <span>{profileSuccessMsg}</span>
                </div>
              )}

              {/* VERIFIED BADGE REQUIREMENTS & ELIGIBILITY CARD */}
              {(() => {
                const currentFormProfile: Partial<UserProfile> = {
                  name: profileName,
                  avatar: profileAvatar,
                  bio: profileBio,
                  institution: profileInstitution,
                  country: profileCountry,
                  education: profileEducation,
                  website: profileWebsite,
                  researchInterests: profileInterests ? profileInterests.split(',').map(s => s.trim()).filter(Boolean) : [],
                  skills: profileSkills ? profileSkills.split(',').map(s => s.trim()).filter(Boolean) : [],
                  googleScholar: profileGoogleScholar,
                  orcid: profileOrcid,
                  linkedin: profileLinkedin,
                  scholarVerifiedStatus,
                };
                const vEval = validateUserVerification(currentFormProfile);
                const scholarUrlStatus = profileGoogleScholar ? validateGoogleScholarUrl(profileGoogleScholar) : null;

                return (
                  <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-base font-extrabold text-slate-900">Verified Badge Requirements & Eligibility</h3>
                          <p className="text-xs text-slate-500">Verification requires 100% complete personal & academic details and a valid Google Scholar link</p>
                        </div>
                      </div>

                      <div>
                        {user.isVerified && scholarVerifiedStatus === 'Verified Researcher' ? (
                          <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold px-3.5 py-1.5 rounded-full border border-emerald-200 shadow-xs">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>VERIFIED RESEARCHER</span>
                          </span>
                        ) : vEval.isEligible ? (
                          <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 text-xs font-bold px-3.5 py-1.5 rounded-full border border-amber-200 shadow-xs">
                            <Clock className="w-4 h-4 text-amber-600" />
                            <span>ELIGIBLE FOR VERIFICATION</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 bg-rose-50 text-rose-700 text-xs font-bold px-3.5 py-1.5 rounded-full border border-rose-200 shadow-xs">
                            <AlertTriangle className="w-4 h-4 text-rose-600" />
                            <span>PROFILE INCOMPLETE</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Status Alert Banner */}
                    {!(user.isVerified && scholarVerifiedStatus === 'Verified Researcher') && (
                      <div className={`p-4 rounded-2xl border text-xs leading-relaxed flex items-start gap-3 ${
                        vEval.isEligible 
                          ? 'bg-amber-50/80 border-amber-200 text-amber-900' 
                          : 'bg-rose-50/80 border-rose-200 text-rose-900'
                      }`}>
                        <Info className={`w-4 h-4 flex-shrink-0 mt-0.5 ${vEval.isEligible ? 'text-amber-600' : 'text-rose-600'}`} />
                        <div>
                          <p className="font-bold">
                            {vEval.isEligible 
                              ? 'Your profile is eligible for verification!' 
                              : 'Complete your profile to become eligible for verification.'}
                          </p>
                          <p className="mt-0.5 opacity-90">
                            {vEval.isEligible
                              ? 'Run Google Scholar profile validation below to activate your Verified Researcher Badge.'
                              : `Missing required fields: ${vEval.missingFields.join(', ')}`}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Progress Checklist */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
                      {/* Personal Details Checklist */}
                      <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/60 space-y-3">
                        <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wide font-mono flex items-center justify-between">
                          <span>Required Personal Info</span>
                          <span className="text-[10px] text-slate-500 font-normal">7 Required Fields</span>
                        </h4>
                        <div className="space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-600 font-medium">Full Name</span>
                            {profileName.trim() ? (
                              <span className="text-emerald-600 font-bold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Complete</span>
                            ) : (
                              <span className="text-rose-500 font-bold flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Required</span>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-600 font-medium">Profile Picture</span>
                            {profileAvatar ? (
                              <span className="text-emerald-600 font-bold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Complete</span>
                            ) : (
                              <span className="text-rose-500 font-bold flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Required</span>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-600 font-medium">Bio & Research Statement</span>
                            {profileBio.trim().length >= 5 ? (
                              <span className="text-emerald-600 font-bold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Complete</span>
                            ) : (
                              <span className="text-rose-500 font-bold flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Required</span>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-600 font-medium">Institution / Organization</span>
                            {profileInstitution.trim() ? (
                              <span className="text-emerald-600 font-bold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Complete</span>
                            ) : (
                              <span className="text-rose-500 font-bold flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Required</span>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-600 font-medium">Country</span>
                            {profileCountry.trim() ? (
                              <span className="text-emerald-600 font-bold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Complete</span>
                            ) : (
                              <span className="text-rose-500 font-bold flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Required</span>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-600 font-medium">Research Interests</span>
                            {profileInterests.trim() ? (
                              <span className="text-emerald-600 font-bold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Complete</span>
                            ) : (
                              <span className="text-rose-500 font-bold flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Required</span>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-600 font-medium">Skills & Methodologies</span>
                            {profileSkills.trim() ? (
                              <span className="text-emerald-600 font-bold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Complete</span>
                            ) : (
                              <span className="text-rose-500 font-bold flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Required</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Academic Details Checklist */}
                      <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/60 space-y-3">
                        <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wide font-mono flex items-center justify-between">
                          <span>Required Academic Info</span>
                          <span className="text-[10px] text-slate-500 font-normal">Academic Criteria</span>
                        </h4>
                        <div className="space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-600 font-medium">Education Details</span>
                            {profileEducation.trim() ? (
                              <span className="text-emerald-600 font-bold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Complete</span>
                            ) : (
                              <span className="text-rose-500 font-bold flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Required</span>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-600 font-medium">Academic Affiliation</span>
                            {profileInstitution.trim() ? (
                              <span className="text-emerald-600 font-bold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Complete</span>
                            ) : (
                              <span className="text-rose-500 font-bold flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Required</span>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-600 font-medium">Google Scholar Profile</span>
                            {!profileGoogleScholar ? (
                              <span className="text-amber-600 font-bold flex items-center gap-1">○ Pending Link</span>
                            ) : scholarUrlStatus?.isValid ? (
                              <span className="text-emerald-600 font-bold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Valid Link</span>
                            ) : (
                              <span className="text-rose-500 font-bold flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Invalid Link</span>
                            )}
                          </div>
                          <div className="flex items-center justify-between opacity-80">
                            <span className="text-slate-600 font-medium">ORCID iD</span>
                            {profileOrcid ? (
                              <span className="text-emerald-600 font-bold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Provided</span>
                            ) : (
                              <span className="text-slate-400 font-medium">Optional</span>
                            )}
                          </div>
                          <div className="flex items-center justify-between opacity-80">
                            <span className="text-slate-600 font-medium">LinkedIn Profile</span>
                            {profileLinkedin ? (
                              <span className="text-emerald-600 font-bold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Provided</span>
                            ) : (
                              <span className="text-slate-400 font-medium">Optional</span>
                            )}
                          </div>
                          <div className="flex items-center justify-between opacity-80">
                            <span className="text-slate-600 font-medium">Website / Portal</span>
                            {profileWebsite ? (
                              <span className="text-emerald-600 font-bold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Provided</span>
                            ) : (
                              <span className="text-slate-400 font-medium">Optional</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-100/70 border border-slate-200/60 rounded-2xl p-3 text-[11px] text-slate-600 flex items-center gap-2">
                      <Shield className="w-4 h-4 text-purple-600 flex-shrink-0" />
                      <span><strong>Verification Policy:</strong> Verified Badges are NOT granted automatically. Luminary or Scholar subscription tiers do NOT grant automatic verification.</span>
                    </div>
                  </div>
                );
              })()}

              {/* MAIN PROFILE FORM */}
              <form onSubmit={handleSaveProfile} className="space-y-8">

                {/* 1. PERSONAL BIO, INSTITUTION & ACADEMIC DETAILS CARD */}
                <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900">Personal & Academic Profile</h3>
                        <p className="text-xs text-slate-500">Your bio, affiliation, research interests, and skills</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">Full Name</label>
                      <input
                        type="text"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        placeholder="e.g. Dr. Ada Lovelace"
                        className="bg-slate-50/80 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 font-semibold outline-none focus:bg-white focus:border-purple-600 transition-all"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">Country of Residence / Institution</label>
                      <input
                        type="text"
                        value={profileCountry}
                        onChange={(e) => setProfileCountry(e.target.value)}
                        placeholder="e.g. India, United States, United Kingdom"
                        className="bg-slate-50/80 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 font-semibold outline-none focus:bg-white focus:border-purple-600 transition-all"
                      />
                    </div>

                    <div className="flex flex-col gap-2 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">Institution / University / Organization</label>
                      <input
                        type="text"
                        value={profileInstitution}
                        onChange={(e) => setProfileInstitution(e.target.value)}
                        placeholder="e.g. Stanford University or Independent Research Lab"
                        className="bg-slate-50/80 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 font-semibold outline-none focus:bg-white focus:border-purple-600 transition-all"
                      />
                    </div>

                    <div className="flex flex-col gap-2 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">Education Details</label>
                      <input
                        type="text"
                        value={profileEducation}
                        onChange={(e) => setProfileEducation(e.target.value)}
                        placeholder="e.g. Ph.D. in Computer Science, MIT (2020)"
                        className="bg-slate-50/80 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 font-semibold outline-none focus:bg-white focus:border-purple-600 transition-all"
                      />
                    </div>

                    <div className="flex flex-col gap-2 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">Bio & Research Statement</label>
                      <textarea
                        rows={3}
                        value={profileBio}
                        onChange={(e) => setProfileBio(e.target.value)}
                        placeholder="Briefly describe your current research focus, methodologies, and academic interests..."
                        className="bg-slate-50/80 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 outline-none focus:bg-white focus:border-purple-600 transition-all resize-none leading-relaxed"
                      />
                    </div>

                    {/* Dynamic Tag Editor for Research Interests */}
                    <div className="flex flex-col gap-2 sm:col-span-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">Research Interests</label>
                        <span className="text-[10px] text-slate-400 font-mono">Comma-separated or tag list</span>
                      </div>
                      <input
                        type="text"
                        value={profileInterests}
                        onChange={(e) => setProfileInterests(e.target.value)}
                        placeholder="e.g. Quantum Computing, Neural Networks, CRISPR, Computational Biology"
                        className="bg-slate-50/80 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 outline-none focus:bg-white focus:border-purple-600 transition-all"
                      />
                      {profileInterests && (
                        <div className="flex flex-wrap gap-2 mt-1">
                          {profileInterests.split(',').map(s => s.trim()).filter(Boolean).map((interest, idx) => (
                            <span key={idx} className="bg-purple-50 text-purple-700 border border-purple-200 text-[11px] font-bold px-3 py-1 rounded-xl flex items-center gap-1.5">
                              <span>{interest}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = profileInterests.split(',').map(s => s.trim()).filter(s => s !== interest).join(', ');
                                  setProfileInterests(updated);
                                }}
                                className="hover:text-purple-950 cursor-pointer text-xs font-bold"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Dynamic Tag Editor for Skills */}
                    <div className="flex flex-col gap-2 sm:col-span-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">Skills & Methodologies</label>
                        <span className="text-[10px] text-slate-400 font-mono">Comma-separated skills</span>
                      </div>
                      <input
                        type="text"
                        value={profileSkills}
                        onChange={(e) => setProfileSkills(e.target.value)}
                        placeholder="e.g. Python, PyTorch, Statistical Analysis, Nextflow, LaTeX"
                        className="bg-slate-50/80 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 outline-none focus:bg-white focus:border-purple-600 transition-all"
                      />
                      {profileSkills && (
                        <div className="flex flex-wrap gap-2 mt-1">
                          {profileSkills.split(',').map(s => s.trim()).filter(Boolean).map((skill, idx) => (
                            <span key={idx} className="bg-slate-100 text-slate-700 border border-slate-200/80 text-[11px] font-semibold px-3 py-1 rounded-xl flex items-center gap-1.5">
                              <span>{skill}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = profileSkills.split(',').map(s => s.trim()).filter(s => s !== skill).join(', ');
                                  setProfileSkills(updated);
                                }}
                                className="hover:text-slate-900 cursor-pointer text-xs font-bold text-slate-400"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. ACADEMIC & SOCIAL IDENTIFIERS CARD */}
                <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                        <Globe className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900">Academic & Social Links</h3>
                        <p className="text-xs text-slate-500">Connect your Google Scholar, ORCID, LinkedIn, and GitHub</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-2 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-purple-600" />
                          <span>Google Scholar Profile URL</span>
                        </span>
                        {profileGoogleScholar ? (
                          validateGoogleScholarUrl(profileGoogleScholar).isValid ? (
                            <span className="text-[10px] text-emerald-600 font-semibold font-mono flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Valid Google Scholar URL
                            </span>
                          ) : (
                            <span className="text-[10px] text-rose-600 font-semibold font-mono flex items-center gap-1">
                              <XCircle className="w-3 h-3" /> Invalid Format or Placeholder
                            </span>
                          )
                        ) : (
                          <span className="text-[10px] text-slate-400 font-mono">scholar.google.com/citations?user=...</span>
                        )}
                      </label>
                      <input
                        type="text"
                        value={profileGoogleScholar}
                        onChange={(e) => setProfileGoogleScholar(e.target.value)}
                        placeholder="https://scholar.google.com/citations?user=..."
                        className={`bg-slate-50/80 border rounded-2xl px-4 py-3 text-xs text-slate-900 font-mono outline-none transition-all ${
                          profileGoogleScholar 
                            ? validateGoogleScholarUrl(profileGoogleScholar).isValid 
                              ? 'border-emerald-300 focus:border-emerald-500 focus:bg-white' 
                              : 'border-rose-300 focus:border-rose-500 focus:bg-white' 
                            : 'border-slate-200 focus:border-purple-600 focus:bg-white'
                        }`}
                      />
                      {profileGoogleScholar && !validateGoogleScholarUrl(profileGoogleScholar).isValid && (
                        <p className="text-[11px] text-rose-600 font-medium leading-tight mt-0.5">
                          {validateGoogleScholarUrl(profileGoogleScholar).error || 'URL must belong to scholar.google.com and follow the citations?user=... format.'}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>ORCID iD</span>
                      </label>
                      <input
                        type="text"
                        value={profileOrcid}
                        onChange={(e) => setProfileOrcid(e.target.value)}
                        placeholder="0000-0002-1825-0097"
                        className="bg-slate-50/80 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 font-mono outline-none focus:bg-white focus:border-purple-600 transition-all"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Personal / Institutional Website</span>
                      </label>
                      <input
                        type="text"
                        value={profileWebsite}
                        onChange={(e) => setProfileWebsite(e.target.value)}
                        placeholder="https://lab.stanford.edu/ada"
                        className="bg-slate-50/80 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 font-mono outline-none focus:bg-white focus:border-purple-600 transition-all"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-blue-600" />
                        <span>LinkedIn Profile URL</span>
                      </label>
                      <input
                        type="text"
                        value={profileLinkedin}
                        onChange={(e) => setProfileLinkedin(e.target.value)}
                        placeholder="https://linkedin.com/in/username"
                        className="bg-slate-50/80 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 font-mono outline-none focus:bg-white focus:border-purple-600 transition-all"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-slate-700" />
                        <span>GitHub Profile URL</span>
                      </label>
                      <input
                        type="text"
                        value={profileGithub}
                        onChange={(e) => setProfileGithub(e.target.value)}
                        placeholder="https://github.com/username"
                        className="bg-slate-50/80 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 font-mono outline-none focus:bg-white focus:border-purple-600 transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. MEMBERSHIP CARD */}
                <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                        <Crown className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900">Membership Card</h3>
                        <p className="text-xs text-slate-500">Your tier level, subscription status, and billing cycle</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProfileViewMode('payments')}
                      className="px-4 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold font-mono rounded-xl border border-purple-200 transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Manage Membership</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 flex flex-col gap-1">
                      <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Current Plan</span>
                      <span className="text-sm font-extrabold text-slate-900">{user.subscriptionTier || user.membershipType || 'Explorer'}</span>
                    </div>
                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 flex flex-col gap-1">
                      <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Membership Status</span>
                      <span className="text-sm font-extrabold text-emerald-600 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span>{user.subscriptionStatus || 'ACTIVE'}</span>
                      </span>
                    </div>
                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 flex flex-col gap-1">
                      <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Subscription Start</span>
                      <span className="text-sm font-bold text-slate-800 font-mono">
                        {user.subscriptionStartDate ? new Date(user.subscriptionStartDate).toLocaleDateString() : '24 Jul 2026'}
                      </span>
                    </div>
                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 flex flex-col gap-1">
                      <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Subscription Expiry</span>
                      <span className="text-sm font-bold text-slate-800 font-mono">
                        {user.subscriptionEnd ? new Date(user.subscriptionEnd).toLocaleDateString() : '24 Jul 2027'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 4. STATISTICS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between gap-3">
                    <span className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Published Projects</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-slate-900">
                        {projects.filter((p: any) => p.ownerId === user.id && p.status !== 'DELETED').length}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">In Directory</span>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between gap-3">
                    <span className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Active Collaborations</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-slate-900">
                        {applications.filter((a: any) => (a.applicantId === user.id || a.ownerId === user.id) && (a.status === 'ACTIVE' || a.status === 'RESERVED')).length}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">Ongoing</span>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between gap-3">
                    <span className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Completed Collaborations</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-slate-900">
                        {applications.filter((a: any) => (a.applicantId === user.id || a.ownerId === user.id) && a.status === 'COMPLETED').length}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">Verified Co-Authorships</span>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between gap-3">
                    <span className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Applications Submitted</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-slate-900">
                        {applications.filter((a: any) => a.applicantId === user.id).length}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">Positions Requested</span>
                    </div>
                  </div>
                </div>

                {/* 5. PAYMENT PREFERENCES (USER CONTROLLED & OPTIONAL) */}
                <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                        <Wallet className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-extrabold text-slate-900">Payment Preferences</h3>
                          <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2.5 py-0.5 rounded-full font-mono uppercase">Optional</span>
                        </div>
                        <p className="text-xs text-slate-500">Configure handles to receive stipends or co-authorship compensation</p>
                      </div>
                    </div>
                  </div>

                  {/* Payment Mode Selector */}
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">Preferred Payment Method</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                      {[
                        { id: 'UPI', label: 'UPI', desc: 'Instant VPA Handle', icon: Wallet },
                        { id: 'Bank Transfer', label: 'Bank Transfer', desc: 'NEFT / Wire', icon: Landmark },
                        { id: 'Negotiable', label: 'Negotiable', desc: 'Direct Agreement', icon: MessageSquare },
                        { id: 'Razorpay.me', label: 'Razorpay.me', desc: 'Custom Link', icon: Globe },
                        { id: 'PayPal', label: 'PayPal', desc: 'Global Transfer', icon: DollarSign },
                      ].map((mode) => {
                        const IconComp = mode.icon;
                        const isSelected = profilePreferredPaymentMode === mode.id;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setProfilePreferredPaymentMode(mode.id as any)}
                            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                              isSelected
                                ? 'bg-purple-50/80 border-purple-600 ring-2 ring-purple-600/20 shadow-sm'
                                : 'bg-slate-50/60 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <div className={`p-2 rounded-xl ${isSelected ? 'bg-purple-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>
                                <IconComp className="w-4 h-4" />
                              </div>
                              {isSelected && <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px]">✓</span>}
                            </div>
                            <div>
                              <p className={`text-xs font-bold ${isSelected ? 'text-purple-950' : 'text-slate-800'}`}>{mode.label}</p>
                              <p className="text-[10px] text-slate-500 font-mono mt-0.5">{mode.desc}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Payment Input Fields */}
                  <div className="p-6 bg-slate-50/80 border border-slate-200/80 rounded-2xl space-y-4">
                    {profilePreferredPaymentMode === 'UPI' && (
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">UPI ID / Virtual Payment Address</label>
                        <input
                          type="text"
                          value={profileUpiId}
                          onChange={(e) => setProfileUpiId(e.target.value)}
                          placeholder="e.g. researcher@upi or 9876543210@paytm"
                          className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 font-mono outline-none focus:border-purple-600 transition-all"
                        />
                      </div>
                    )}

                    {profilePreferredPaymentMode === 'Bank Transfer' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="flex flex-col gap-2">
                          <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">Bank Name</label>
                          <input
                            type="text"
                            value={profileBankName}
                            onChange={(e) => setProfileBankName(e.target.value)}
                            placeholder="e.g. HDFC Bank"
                            className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-xs text-slate-900 outline-none focus:border-purple-600"
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">Account Number</label>
                          <input
                            type="text"
                            value={profileAccountNo}
                            onChange={(e) => setProfileAccountNo(e.target.value)}
                            placeholder="e.g. 50100234567890"
                            className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-xs text-slate-900 font-mono outline-none focus:border-purple-600"
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">IFSC Code</label>
                          <input
                            type="text"
                            value={profileIfscCode}
                            onChange={(e) => setProfileIfscCode(e.target.value)}
                            placeholder="e.g. HDFC0001234"
                            className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-xs text-slate-900 font-mono uppercase outline-none focus:border-purple-600"
                          />
                        </div>
                      </div>
                    )}

                    {profilePreferredPaymentMode === 'Razorpay.me' && (
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">Razorpay.me Handle</label>
                        <input
                          type="text"
                          value={profileRazorpayMe}
                          onChange={(e) => setProfileRazorpayMe(e.target.value)}
                          placeholder="e.g. razorpay.me/@username"
                          className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 font-mono outline-none focus:border-purple-600"
                        />
                      </div>
                    )}

                    {profilePreferredPaymentMode === 'PayPal' && (
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">PayPal Email</label>
                        <input
                          type="email"
                          value={profilePaypal}
                          onChange={(e) => setProfilePaypal(e.target.value)}
                          placeholder="e.g. scholar@example.com"
                          className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 font-mono outline-none focus:border-purple-600"
                        />
                      </div>
                    )}

                    {profilePreferredPaymentMode === 'Negotiable' && (
                      <p className="text-xs text-slate-500 leading-relaxed font-sans">
                        You have selected Negotiable. Payout amounts and modes will be discussed directly with project lead investigators upon application acceptance.
                      </p>
                    )}

                    {/* Optional Payment Instructions */}
                    <div className="flex flex-col gap-2 pt-2 border-t border-slate-200/60">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">Payment Instructions (Optional)</label>
                      <textarea
                        rows={2}
                        value={profilePaymentInstructions}
                        onChange={(e) => setProfilePaymentInstructions(e.target.value)}
                        placeholder="e.g. Please process research stipend payouts on the 1st of every calendar month..."
                        className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-xs text-slate-900 outline-none focus:border-purple-600 transition-all resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 6. ACCOUNT SETTINGS & PRIVACY CONTROLS */}
                <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                        <Lock className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900">Account & Privacy Settings</h3>
                        <p className="text-xs text-slate-500">Manage profile visibility, direct messages, and account security</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-slate-900">Show Verified Scholar Badge</p>
                        <p className="text-[11px] text-slate-500">Display verification status on project listings</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPrivacyShowScholarBadge(!privacyShowScholarBadge)}
                        className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${privacyShowScholarBadge ? 'bg-purple-600' : 'bg-slate-300'}`}
                      >
                        <span className={`w-5 h-5 rounded-full bg-white shadow-sm absolute top-0.5 transition-transform ${privacyShowScholarBadge ? 'right-0.5' : 'left-0.5'}`} />
                      </button>
                    </div>

                    <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-slate-900">Allow Direct Messages</p>
                        <p className="text-[11px] text-slate-500">Enable potential co-authors to message you</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPrivacyAllowMessages(!privacyAllowMessages)}
                        className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${privacyAllowMessages ? 'bg-purple-600' : 'bg-slate-300'}`}
                      >
                        <span className={`w-5 h-5 rounded-full bg-white shadow-sm absolute top-0.5 transition-transform ${privacyAllowMessages ? 'right-0.5' : 'left-0.5'}`} />
                      </button>
                    </div>

                    <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-slate-900">Show Email on Profile</p>
                        <p className="text-[11px] text-slate-500">Make email visible to accepted collaborators</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPrivacyShowEmail(!privacyShowEmail)}
                        className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${privacyShowEmail ? 'bg-purple-600' : 'bg-slate-300'}`}
                      >
                        <span className={`w-5 h-5 rounded-full bg-white shadow-sm absolute top-0.5 transition-transform ${privacyShowEmail ? 'right-0.5' : 'left-0.5'}`} />
                      </button>
                    </div>

                    <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-slate-900">Public Researcher Profile</p>
                        <p className="text-[11px] text-slate-500">Include profile in directory search results</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPrivacyPublicProfile(!privacyPublicProfile)}
                        className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${privacyPublicProfile ? 'bg-purple-600' : 'bg-slate-300'}`}
                      >
                        <span className={`w-5 h-5 rounded-full bg-white shadow-sm absolute top-0.5 transition-transform ${privacyPublicProfile ? 'right-0.5' : 'left-0.5'}`} />
                      </button>
                    </div>
                  </div>

                  {/* Danger Zone: Delete Account */}
                  <div className="pt-6 border-t border-rose-100 flex items-center justify-between bg-rose-50/40 p-5 rounded-2xl border border-rose-100">
                    <div>
                      <p className="text-xs font-bold text-rose-950">Delete Account</p>
                      <p className="text-[11px] text-rose-700">Permanently erase your research profile, applications, and saved preferences</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsDeleteAccountOpen(true)}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold font-mono rounded-xl transition-colors cursor-pointer"
                    >
                      Delete Account
                    </button>
                  </div>
                </div>

                {/* SAVE BUTTON BAR */}
                <div className="flex flex-col sm:flex-row items-center justify-between bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm gap-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>All changes synchronized permanently to your secure account profile</span>
                  </div>
                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="w-full sm:w-auto px-8 py-3.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs font-mono uppercase tracking-wider rounded-2xl shadow-md shadow-purple-600/20 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSavingProfile ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving Profile...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Save Profile & Preferences</span>
                      </>
                    )}
                  </button>
                </div>

              </form>

            </div>
          )}

          {/* ======================================================== */}
          {/* VIEW 2: PAYMENTS PAGE                                   */}
          {/* ======================================================== */}
          {profileViewMode === 'payments' && (() => {
            const userTierRaw = (user.membershipType || user.membership || user.subscriptionTier || 'Explorer').toLowerCase();
            let currentTierName = 'Explorer';
            let maxProposals = 5;
            let maxCollaborations = 5;

            if (userTierRaw.includes('scholar') || userTierRaw.includes('pro')) {
              currentTierName = 'Scholar';
              maxProposals = 100;
              maxCollaborations = 25;
            } else if (userTierRaw.includes('plus')) {
              currentTierName = 'Plus';
              maxProposals = 1000;
              maxCollaborations = 100;
            } else if (userTierRaw.includes('luminary') || userTierRaw.includes('infinite')) {
              currentTierName = 'Luminary';
              maxProposals = Infinity;
              maxCollaborations = Infinity;
            }

            const userPublishedProposalsCount = (projects || []).filter(p => p.ownerId === user.id).length;
            const userActiveCollaborationsCount = (applications || []).filter(
              a => a.applicantId === user.id && (a.status === 'RESERVED' || a.status === 'ACTIVE')
            ).length;

            const proposalsPercentage = maxProposals === Infinity ? 0 : Math.min(100, Math.round((userPublishedProposalsCount / maxProposals) * 100));
            const collabsPercentage = maxCollaborations === Infinity ? 0 : Math.min(100, Math.round((userActiveCollaborationsCount / maxCollaborations) * 100));

            return (
            <div className="space-y-8 animate-in fade-in duration-200">

              {/* 1. MEMBERSHIP STATUS HERO BANNER */}
              <div className="bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 text-white p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-800 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                <div className="space-y-3 max-w-xl z-10">
                  <div className="flex items-center gap-2">
                    <span className="bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-extrabold px-3 py-1 rounded-full font-mono uppercase tracking-widest flex items-center gap-1.5">
                      <Crown className="w-3.5 h-3.5 text-amber-400" />
                      <span>{`CELESTÉ ${currentTierName.toUpperCase()} TIER`}</span>
                    </span>
                    <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-extrabold px-3 py-1 rounded-full font-mono uppercase tracking-widest flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>{user.subscriptionStatus || 'ACTIVE'}</span>
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Subscription & Billing Overview</h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
                    Your {currentTierName} membership tier provides allocation for {maxProposals === Infinity ? 'unlimited' : maxProposals} proposals/month and {maxCollaborations === Infinity ? 'unlimited' : maxCollaborations} active collaboration slots across the Celesté research network.
                  </p>
                  <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-mono text-slate-300">
                    <div>Start Date: <span className="font-bold text-white">{user.subscriptionStartDate ? new Date(user.subscriptionStartDate).toLocaleDateString() : '24 Jul 2026'}</span></div>
                    <div>Renewal Date: <span className="font-bold text-white">{user.subscriptionEnd ? new Date(user.subscriptionEnd).toLocaleDateString() : '24 Jul 2027'}</span></div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row md:flex-col gap-3 w-full md:w-auto z-10">
                  <button
                    type="button"
                    onClick={() => onNavigate && onNavigate('pricing')}
                    className="px-6 py-3 bg-white text-slate-900 hover:bg-slate-100 text-xs font-extrabold font-mono rounded-2xl shadow-lg transition-all cursor-pointer text-center flex items-center justify-center gap-2"
                  >
                    <Zap className="w-4 h-4 text-purple-600" />
                    <span>Upgrade Membership</span>
                  </button>
                </div>
              </div>

              {/* 2. PAYMENT HISTORY LEDGER */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-4 gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                      <Receipt className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">Payment History & Ledger</h3>
                      <p className="text-xs text-slate-500">Track membership receipts, position fees, and stipend transactions</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">Total Transactions: {transactions.length}</span>
                </div>

                {transactions.length === 0 ? (
                  /* Clean Apple-style Empty State */
                  <div className="p-12 text-center flex flex-col items-center justify-center bg-slate-50/50 rounded-2xl border border-slate-200/60 my-4 space-y-4">
                    <div className="w-16 h-16 rounded-3xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                      <Receipt className="w-8 h-8" />
                    </div>
                    <div className="space-y-1 max-w-sm">
                      <h4 className="text-sm font-bold text-slate-800">No Payment History Recorded</h4>
                      <p className="text-xs text-slate-500 leading-relaxed font-sans">
                        All receipts for membership upgrades, research position allocation fees, and refund records will be listed here automatically.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate && onNavigate('pricing')}
                      className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold font-mono rounded-xl shadow-sm transition-all cursor-pointer"
                    >
                      Explore Membership Tiers
                    </button>
                  </div>
                ) : (
                  /* Transaction Table */
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                          <th className="py-3 px-4">Invoice / Date</th>
                          <th className="py-3 px-4">Description</th>
                          <th className="py-3 px-4">Method</th>
                          <th className="py-3 px-4">Amount</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {transactions.map((tx) => (
                          <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-4 px-4 font-mono font-semibold text-slate-900">
                              <div>{tx.invoiceNo || tx.id}</div>
                              <div className="text-[10px] text-slate-400 font-sans">{tx.date}</div>
                            </td>
                            <td className="py-4 px-4 font-semibold text-slate-800">
                              {tx.projectTitle || 'Celesté Scholar Membership Subscription'}
                            </td>
                            <td className="py-4 px-4 font-mono text-slate-600">
                              {tx.paymentMethod || 'UPI'}
                            </td>
                            <td className="py-4 px-4 font-mono font-extrabold text-slate-900">
                              ₹{(tx.amount || 0).toLocaleString('en-IN')}
                            </td>
                            <td className="py-4 px-4">
                              <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full font-mono uppercase ${
                                tx.status === 'Success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                tx.status === 'Refunded' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                                'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}>
                                {tx.status}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-right space-x-2 font-mono">
                              <button
                                type="button"
                                onClick={() => toast.success(`Receipt downloaded for invoice ${tx.invoiceNo || tx.id}`)}
                                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                              >
                                Receipt
                              </button>
                              {tx.status !== 'Refunded' && (
                                <button
                                  type="button"
                                  onClick={() => setSelectedRefundTx(tx)}
                                  className="px-3 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                                >
                                  Refund
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* 3. BILLING INFORMATION */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                      <Landmark className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">Billing & Tax Information</h3>
                      <p className="text-xs text-slate-500">Your billing profile, GST/Tax country, and receipt email</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">Receipt Email</label>
                    <input
                      type="text"
                      readOnly
                      value={user.email}
                      className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-700 font-mono outline-none cursor-not-allowed"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">Country / Region</label>
                    <input
                      type="text"
                      value={profileCountry}
                      onChange={(e) => setProfileCountry(e.target.value)}
                      placeholder="e.g. India"
                      className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 font-semibold outline-none focus:border-purple-600 transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">Saved Payout Handle</label>
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 font-mono font-bold truncate">
                      {profilePreferredPaymentMode}: {profileUpiId || profileAccountNo || profileRazorpayMe || profilePaypal || 'Configured in Profile'}
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. SUBSCRIPTION QUOTAS & DETAILS */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                      <Sliders className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">Subscription Quotas & Details</h3>
                      <p className="text-xs text-slate-500">Live usage metrics for proposal submissions and active slots</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold font-mono px-3 py-1 bg-purple-50 text-purple-700 rounded-full border border-purple-100">
                    {currentTierName} Tier Active
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-slate-800">Monthly Proposal Quota</span>
                      <span className="text-purple-600 font-bold">
                        {userPublishedProposalsCount} / {maxProposals === Infinity ? 'Unlimited' : maxProposals} Used
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-purple-600 rounded-full transition-all duration-300"
                        style={{ width: maxProposals === Infinity ? '100%' : `${proposalsPercentage}%` }} 
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Resets on 1st of next month ({currentTierName} Tier limit: {maxProposals === Infinity ? 'Unlimited' : `${maxProposals} proposals/mo`}).
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-slate-800 font-sans">Active Collaboration Capacity</span>
                      <span className="text-purple-600 font-bold">
                        {userActiveCollaborationsCount} / {maxCollaborations === Infinity ? 'Unlimited' : maxCollaborations} Slots
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-purple-600 rounded-full transition-all duration-300"
                        style={{ width: maxCollaborations === Infinity ? '100%' : `${collabsPercentage}%` }} 
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Concurrent active research studies capacity ({currentTierName} Tier limit: {maxCollaborations === Infinity ? 'Unlimited' : `${maxCollaborations} collaborations`}).
                    </p>
                  </div>
                </div>
              </div>

              {/* 5. UPGRADE MEMBERSHIP COMPARISON CARDS */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-4 gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">Upgrade Membership Tiers</h3>
                      <p className="text-xs text-slate-500">Choose the ideal tier for your research output and team scale</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Explorer */}
                  <div className={`p-6 rounded-3xl border flex flex-col justify-between space-y-6 transition-all ${
                    currentTierName === 'Explorer' ? 'border-purple-300 bg-purple-50/20 shadow-sm' : 'border-slate-200 bg-white hover:shadow-md'
                  }`}>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold font-mono px-3 py-1 rounded-full bg-slate-100 text-slate-600 uppercase">Explorer</span>
                        {currentTierName === 'Explorer' && (
                          <span className="text-[9px] font-bold font-mono text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">Current Tier</span>
                        )}
                      </div>
                      <h4 className="text-xl font-black text-slate-900">₹0 <span className="text-xs font-normal text-slate-400">/ forever</span></h4>
                      <p className="text-xs text-slate-500">For observing independent research.</p>
                      <ul className="text-xs space-y-2 text-slate-600 pt-2 font-sans">
                        <li className="flex items-center gap-2">✓ 5 proposals/month</li>
                        <li className="flex items-center gap-2">✓ 5 collaborations</li>
                        <li className="flex items-center gap-2">✓ Messaging & Profile</li>
                      </ul>
                    </div>
                    <button
                      type="button"
                      disabled
                      className="w-full py-2.5 bg-slate-100 text-slate-400 text-xs font-bold font-mono rounded-xl cursor-not-allowed text-center"
                    >
                      {currentTierName === 'Explorer' ? 'Current Free Tier' : 'Free Plan'}
                    </button>
                  </div>

                  {/* Scholar */}
                  <div className={`p-6 rounded-3xl border-2 flex flex-col justify-between space-y-6 shadow-xl relative overflow-hidden ${
                    currentTierName === 'Scholar' ? 'border-purple-400 bg-slate-950 text-white' : 'border-purple-600 bg-slate-900 text-white'
                  }`}>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold font-mono px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase">Most Popular</span>
                        {currentTierName === 'Scholar' && (
                          <span className="text-[9px] font-bold font-mono text-emerald-400 bg-emerald-950/80 border border-emerald-500/40 px-2 py-0.5 rounded-full">Current Tier</span>
                        )}
                      </div>
                      <h4 className="text-xl font-black text-white">₹3,000 <span className="text-xs font-normal text-slate-400">/ month</span></h4>
                      <p className="text-xs text-slate-300">For active researchers & co-authors.</p>
                      <ul className="text-xs space-y-2 text-slate-300 pt-2">
                        <li className="flex items-center gap-2">✓ 100 proposals/month</li>
                        <li className="flex items-center gap-2">✓ 25 collaborations</li>
                        <li className="flex items-center gap-2">✓ Featured Researcher Profile</li>
                        <li className="flex items-center gap-2">✓ Priority Search Index & Support</li>
                      </ul>
                    </div>
                    {currentTierName === 'Scholar' ? (
                      <button
                        type="button"
                        disabled
                        className="w-full py-2.5 bg-purple-900/60 text-purple-200 text-xs font-bold font-mono rounded-xl cursor-not-allowed text-center border border-purple-500/30"
                      >
                        Active Tier
                      </button>
                    ) : (
                      <a
                        href="https://pages.razorpay.com/pl_TDirDvW2YIsgai/view"
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold font-mono rounded-xl transition-all text-center block shadow-md"
                      >
                        Become a Scholar
                      </a>
                    )}
                  </div>

                  {/* Plus */}
                  <div className={`p-6 rounded-3xl border flex flex-col justify-between space-y-6 transition-all ${
                    currentTierName === 'Plus' ? 'border-blue-400 bg-blue-50/20 shadow-sm' : 'border-slate-200 bg-white hover:shadow-md'
                  }`}>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold font-mono px-3 py-1 rounded-full bg-blue-50 text-blue-700 uppercase">Power User</span>
                        {currentTierName === 'Plus' && (
                          <span className="text-[9px] font-bold font-mono text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">Current Tier</span>
                        )}
                      </div>
                      <h4 className="text-xl font-black text-slate-900">₹6,000 <span className="text-xs font-normal text-slate-400">/ month</span></h4>
                      <p className="text-xs text-slate-500">For heavy collaboration networks.</p>
                      <ul className="text-xs space-y-2 text-slate-600 pt-2">
                        <li className="flex items-center gap-2">✓ 1,000 proposals/month</li>
                        <li className="flex items-center gap-2">✓ 100 collaborations</li>
                        <li className="flex items-center gap-2">✓ Verified Badge & Team Invitations</li>
                      </ul>
                    </div>
                    {currentTierName === 'Plus' ? (
                      <button
                        type="button"
                        disabled
                        className="w-full py-2.5 bg-slate-100 text-slate-400 text-xs font-bold font-mono rounded-xl cursor-not-allowed text-center"
                      >
                        Active Tier
                      </button>
                    ) : (
                      <a
                        href="https://pages.razorpay.com/pl_TDipN8a91ORK6A/view"
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold font-mono rounded-xl transition-all text-center block"
                      >
                        Upgrade to Plus
                      </a>
                    )}
                  </div>

                  {/* Luminary */}
                  <div className={`p-6 rounded-3xl border flex flex-col justify-between space-y-6 transition-all ${
                    currentTierName === 'Luminary' ? 'border-amber-400 bg-amber-50/30 shadow-sm' : 'border-slate-200 bg-white hover:shadow-md'
                  }`}>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold font-mono px-3 py-1 rounded-full bg-amber-50 text-amber-700 uppercase">Luminary</span>
                        {currentTierName === 'Luminary' && (
                          <span className="text-[9px] font-bold font-mono text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">Current Tier</span>
                        )}
                      </div>
                      <h4 className="text-xl font-black text-slate-900">₹50,000 <span className="text-xs font-normal text-slate-400">/ year</span></h4>
                      <p className="text-xs text-slate-500">For principal labs & institutions.</p>
                      <ul className="text-xs space-y-2 text-slate-600 pt-2">
                        <li className="flex items-center gap-2">✓ Unlimited proposals</li>
                        <li className="flex items-center gap-2">✓ Unlimited collaborations</li>
                        <li className="flex items-center gap-2">✓ Premium Verification & VIP Support</li>
                      </ul>
                    </div>
                    {currentTierName === 'Luminary' ? (
                      <button
                        type="button"
                        disabled
                        className="w-full py-2.5 bg-amber-100 text-amber-800 text-xs font-bold font-mono rounded-xl cursor-not-allowed text-center"
                      >
                        Active Tier
                      </button>
                    ) : (
                      <a
                        href="https://pages.razorpay.com/pl_TDirDvW2YIsgai/view"
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold font-mono rounded-xl transition-all text-center block"
                      >
                        Join Luminary
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* 6. REFUND POLICY CARD */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">Refund Policy & Money-Back Guarantee</h3>
                      <p className="text-xs text-slate-500">100% risk-free 7-day refund guarantee on subscription upgrades</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>7-Day Guarantee</span>
                    </span>
                    <p className="text-xs text-slate-600 leading-relaxed font-sans">
                      If you are not satisfied with your membership upgrade within 7 days, request a 100% refund with zero questions asked.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-purple-600" />
                      <span>30 / 70 Escrow Split</span>
                    </span>
                    <p className="text-xs text-slate-600 leading-relaxed font-sans">
                      Position fees use a 30% platform allocation and 70% share split. Unused escrow allocations revert cleanly upon cancellation.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                      <RefreshCw className="w-4 h-4 text-blue-600" />
                      <span>Instant Refund Logging</span>
                    </span>
                    <p className="text-xs text-slate-600 leading-relaxed font-sans">
                      Refund requests are processed automatically and returned back to your original source account within 3–5 business days.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          );
        })()}

        </div>
      )}

      {/* DELETE ACCOUNT CONFIRMATION MODAL */}
      {isDeleteAccountOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 space-y-5 border border-slate-200">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Delete Account Permanently?</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                This action is irreversible. All your researcher metrics, active project proposals, and saved payout settings will be permanently erased.
              </p>
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-bold font-mono text-slate-700 uppercase">
                Type <span className="text-rose-600 font-extrabold">DELETE</span> to confirm
              </label>
              <input
                type="text"
                value={deleteConfirmInput}
                onChange={(e) => setDeleteConfirmInput(e.target.value)}
                placeholder="DELETE"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-xs font-mono font-bold text-slate-900 outline-none focus:border-rose-600"
              />
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsDeleteAccountOpen(false);
                  setDeleteConfirmInput('');
                }}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold font-mono rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (deleteConfirmInput.trim().toUpperCase() !== 'DELETE') {
                    toast.error('Please type DELETE to confirm.');
                    return;
                  }
                  toast.success('Account deletion request initiated.');
                  setIsDeleteAccountOpen(false);
                  setTimeout(() => {
                    if (onNavigate) onNavigate('landing');
                    else window.location.reload();
                  }, 1500);
                }}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold font-mono rounded-xl shadow-md cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REFUND REQUEST MODAL */}
      {selectedRefundTx && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-6 space-y-5 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                  <RefreshCw className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Request Transaction Refund</h3>
                  <p className="text-xs text-slate-500 font-mono">Invoice #{selectedRefundTx.invoiceNo || selectedRefundTx.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRefundTx(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction Date:</span>
                <span className="font-bold text-slate-800">{selectedRefundTx.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Item / Project:</span>
                <span className="font-bold text-slate-800 truncate max-w-[200px]">{selectedRefundTx.projectTitle || 'Membership Subscription'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount Paid:</span>
                <span className="font-extrabold text-slate-900">₹{(selectedRefundTx.amount || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">Reason for Refund</label>
              <textarea
                rows={3}
                value={refundReasonInput}
                onChange={(e) => setRefundReasonInput(e.target.value)}
                placeholder="Briefly state why you are requesting a refund..."
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs text-slate-900 outline-none focus:border-purple-600 resize-none font-sans"
              />
            </div>

            <div className="p-3 bg-purple-50 border border-purple-100 rounded-2xl text-[11px] text-purple-900 leading-relaxed font-sans flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
              <span>Under Celesté policy, 100% of your payment will be refunded to your original payment method within 3–5 business days.</span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedRefundTx(null)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold font-mono rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onSetTransactions(prev => prev.map(t => t.id === selectedRefundTx.id ? { ...t, status: 'Refunded' as const } : t));
                  toast.success(`Refund request processed for ${selectedRefundTx.invoiceNo || selectedRefundTx.id}. Status updated to Refunded.`);
                  setSelectedRefundTx(null);
                  setRefundReasonInput('');
                }}
                className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold font-mono rounded-xl shadow-md cursor-pointer"
              >
                Process Refund Request
              </button>
            </div>
          </div>
        </div>
      )} 
        {editingProject && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 flex flex-col gap-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-800">Edit Project & Collaboration Terms</h3>
                    <p className="text-xs text-slate-500 font-mono">UPDATE COLLABORATION POLICY & SLOTS MATRIX</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5 sm:col-span-2">
                    <label className="text-[10px] font-bold font-mono text-slate-600 uppercase">Project Title</label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 sm:col-span-2">
                    <label className="text-[10px] font-bold font-mono text-slate-600 uppercase">Description</label>
                    <textarea
                      rows={3}
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 resize-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold font-mono text-slate-600 uppercase">Expected Duration</label>
                    <input
                      type="text"
                      value={editDuration}
                      onChange={(e) => setEditDuration(e.target.value)}
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold font-mono text-slate-600 uppercase">Fee Structure</label>
                    <select
                      value={editFeeStructure}
                      onChange={(e) => setEditFeeStructure(e.target.value as any)}
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                    >
                      <option value="Fixed">Fixed Fee</option>
                      <option value="Range">Fee Range</option>
                      <option value="Hourly">Hourly</option>
                      <option value="Negotiable">Negotiable</option>
                      <option value="Unpaid">Unpaid</option>
                    </select>
                  </div>

                  {editFeeStructure === 'Fixed' && (
                    <div className="flex flex-col gap-1.5 animate-in fade-in duration-200">
                      <label className="text-[10px] font-bold font-mono text-slate-600 uppercase">
                        Fee (₹)
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 25,000"
                        value={editFixedFeeAmount}
                        onChange={(e) => setEditFixedFeeAmount(e.target.value)}
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium"
                      />
                    </div>
                  )}

                  {editFeeStructure === 'Range' && (
                    <div className="grid grid-cols-2 gap-2 animate-in fade-in duration-200">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold font-mono text-slate-600 uppercase">
                          Min Fee (₹)
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. 10,000"
                          value={editMinFeeAmount}
                          onChange={(e) => setEditMinFeeAmount(e.target.value)}
                          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold font-mono text-slate-600 uppercase">
                          Max Fee (₹)
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. 25,000"
                          value={editMaxFeeAmount}
                          onChange={(e) => setEditMaxFeeAmount(e.target.value)}
                          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium"
                        />
                      </div>
                    </div>
                  )}

                  {editFeeStructure === 'Hourly' && (
                    <div className="flex flex-col gap-1.5 animate-in fade-in duration-200">
                      <label className="text-[10px] font-bold font-mono text-slate-600 uppercase">
                        Hourly Rate (₹/hour)
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 1,500"
                        value={editHourlyRateAmount}
                        onChange={(e) => setEditHourlyRateAmount(e.target.value)}
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium"
                      />
                    </div>
                  )}

                  {editFeeStructure === 'Negotiable' && (
                    <div className="flex flex-col justify-end pb-1 animate-in fade-in duration-200">
                      <span className="text-xs text-amber-600 bg-amber-50 border border-amber-100 rounded-xl py-2 px-3 font-medium">
                        🤝 Terms are negotiable upon candidate selection.
                      </span>
                    </div>
                  )}

                  {editFeeStructure === 'Unpaid' && (
                    <div className="flex flex-col justify-end pb-1 animate-in fade-in duration-200">
                      <span className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-xl py-2 px-3 font-medium">
                        🛡️ Unpaid Collaboration / Academic Research.
                      </span>
                    </div>
                  )}

                {editFeeStructure !== 'Unpaid' && editFeeStructure !== 'Negotiable' && (
                  <div className="sm:col-span-2 p-4 bg-purple-50/60 rounded-xl border border-purple-100 flex flex-col gap-3">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold font-mono text-slate-700 uppercase">
                          Compensation Amount
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. ₹10,000 or $500"
                          value={editCostAmount}
                          onChange={(e) => setEditCostAmount(e.target.value)}
                          className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 font-medium"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold font-mono text-slate-700 uppercase">Payment Method</label>
                        <div className="grid grid-cols-3 gap-2">
                          {(['UPI', 'Bank Transfer', 'Negotiable'] as const).map((method) => (
                            <button
                              key={method}
                              type="button"
                              onClick={() => setEditPaymentMethod(method)}
                              className={`py-1.5 px-3 rounded-lg border text-xs font-bold font-mono transition-all cursor-pointer ${
                                editPaymentMethod === method
                                  ? 'bg-purple-600 text-white border-purple-600'
                                  : 'bg-white text-slate-600 border-slate-200'
                              }`}
                            >
                              {method}
                            </button>
                          ))}
                        </div>
                      </div>

                      {editPaymentMethod === 'UPI' && (
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold font-mono text-slate-600 uppercase">UPI ID (Private / Payment Processing Only)</label>
                          <input
                            type="text"
                            placeholder="e.g. username@upi"
                            value={editOwnerUpiId}
                            onChange={(e) => setEditOwnerUpiId(e.target.value)}
                            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                          />
                        </div>
                      )}

                      {editPaymentMethod === 'Bank Transfer' && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            placeholder="Bank Name"
                            value={editBankName}
                            onChange={(e) => setEditBankName(e.target.value)}
                            className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Account Number"
                            value={editAccountNo}
                            onChange={(e) => setEditAccountNo(e.target.value)}
                            className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                          />
                          <input
                            type="text"
                            placeholder="IFSC Code"
                            value={editIfscCode}
                            onChange={(e) => setEditIfscCode(e.target.value)}
                            className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono uppercase"
                          />
                        </div>
                      )}

                      <div className="flex items-center gap-2 p-2.5 bg-purple-50/60 rounded-xl border border-purple-100">
                        <input
                          type="checkbox"
                          id="editSharePaymentDetailsCheck"
                          checked={editSharePaymentDetails}
                          onChange={(e) => setEditSharePaymentDetails(e.target.checked)}
                          className="w-3.5 h-3.5 text-purple-600 rounded border-slate-300 focus:ring-purple-500 cursor-pointer"
                        />
                        <label htmlFor="editSharePaymentDetailsCheck" className="text-[11px] font-semibold text-slate-800 cursor-pointer">
                          Share payment details (UPI/Bank info) with accepted applicants
                        </label>
                      </div>

                      <div className="p-2.5 bg-slate-900 rounded-lg text-[10px] text-slate-200 leading-normal font-sans">
                        "Celesté facilitates collaboration between users and is not responsible for private payment arrangements or disputes arising from them."
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold font-mono text-slate-500 uppercase">Collaborator Slots</span>
                    <button
                      type="button"
                      onClick={handleAddNewSlot}
                      className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg text-xs font-bold font-mono transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Slot</span>
                    </button>
                  </div>
                  <div className="flex flex-col gap-3 max-h-60 overflow-y-auto pr-1">
                    {editingProject.slotsDetails?.map((slot, idx) => (
                      <div key={slot.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col gap-2 font-sans">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="flex flex-col gap-1 sm:col-span-3">
                          <label className="text-[9px] font-bold text-slate-400 uppercase font-mono">Custom Slot Title</label>
                          <input
                            type="text"
                            value={slotTitleInputs[slot.id] ?? slot.title}
                            onChange={(e) => setSlotTitleInputs(prev => ({ ...prev, [slot.id]: e.target.value }))}
                            className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 outline-none font-sans"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase font-mono">Custom Fee (INR)</label>
                          <input
                            type="text"
                            placeholder="e.g. ₹2,500"
                            value={slotFeeInputs[slot.id] ?? slot.fee ?? ''}
                            onChange={(e) => setSlotFeeInputs(prev => ({ ...prev, [slot.id]: e.target.value }))}
                            className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono font-semibold text-slate-800 outline-none"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase font-mono">Slot Status</label>
                          <select
                            value={slotStatusInputs[slot.id] ?? 'Open'}
                            onChange={(e) => setSlotStatusInputs(prev => ({ ...prev, [slot.id]: e.target.value as any }))}
                            className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 outline-none font-sans"
                          >
                            <option value="Open">Open (Available Vacancy)</option>
                            <option value="Reserved">Reserved (Assigned Position)</option>
                            <option value="Joined">Joined (Active Scholar Joined)</option>
                          </select>
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase font-mono">Assigned Scholar Name</label>
                          <input
                            type="text"
                            placeholder="Vacancy"
                            value={slotAssignedToInputs[slot.id] ?? ''}
                            onChange={(e) => setSlotAssignedToInputs(prev => ({ ...prev, [slot.id]: e.target.value }))}
                            className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 outline-none font-sans"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3 rounded-b-2xl">
              <button
                onClick={() => setEditingProject(null)}
                className="px-4 py-2 text-slate-500 hover:text-slate-800 text-xs font-bold font-mono rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                Discard Edits
              </button>
              <button
                onClick={handleSaveProjectEdits}
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold font-mono rounded-lg shadow-sm cursor-pointer"
              >
                Save Project & Slots Matrix
              </button>
            </div>
          </div>
        </div>
      )}


      {activeSubTab === 'messages' && (
        <div className="flex h-[600px] border border-slate-200 rounded-2xl overflow-hidden animate-in fade-in duration-200">
          <div className="w-1/3 bg-slate-50 border-r border-slate-200 flex flex-col">
            <div className="p-4 border-b border-slate-200 bg-white">
              <h3 className="font-display font-bold text-slate-800 text-sm">Direct Messages</h3>
            </div>
            <div className="flex-1 overflow-y-auto">
              {Object.keys(messagesHistory).length === 0 ? (
                <div className="p-6 text-center text-slate-400 font-mono text-xs">No message history found.</div>
              ) : (
                Object.keys(messagesHistory).map(contact => (
                  <button
                    key={contact}
                    onClick={() => setMessagesContact(contact)}
                    className={`w-full text-left p-4 border-b border-slate-100 transition-colors flex items-center gap-3 ${
                      messagesContact === contact ? 'bg-white border-l-4 border-l-purple-500' : 'hover:bg-slate-100 border-l-4 border-l-transparent'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-100 to-indigo-50 flex items-center justify-center border border-purple-200 flex-shrink-0">
                      <span className="text-purple-700 font-bold text-xs">{contact.charAt(0)}</span>
                    </div>
                    <div className="overflow-hidden">
                      <div className="font-bold text-slate-800 text-xs truncate">{contact}</div>
                      <div className="text-[10px] text-slate-500 font-mono truncate">
                        {messagesHistory[contact][messagesHistory[contact].length - 1]?.text}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
          <div className="w-2/3 bg-white flex flex-col text-left">
            <div className="p-4 border-b border-slate-100 flex items-center gap-3 bg-white">
               <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-100 to-indigo-50 flex items-center justify-center border border-purple-200 flex-shrink-0">
                  <span className="text-purple-700 font-bold text-xs">{messagesContact ? messagesContact.charAt(0) : '?'}</span>
                </div>
              <h3 className="font-display font-bold text-slate-800">{messagesContact || 'Select a conversation'}</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-slate-50">
              {(messagesHistory[messagesContact] || []).map((msg, i) => {
                const isMe = msg.sender === 'You';
                return (
                  <div key={i} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                      isMe 
                        ? 'bg-purple-600 text-white rounded-br-sm' 
                        : 'bg-white border border-slate-200 text-slate-700 rounded-bl-sm'
                    }`}>
                      {msg.text}
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono mt-1 px-1">{msg.time}</span>
                  </div>
                );
              })}
            </div>
            <div className="p-4 bg-white border-t border-slate-100">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Type your message..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-purple-400 focus:bg-white transition-colors"
                  value={messagesVal}
                  onChange={(e) => setMessagesVal(e.target.value)}
                  onKeyDown={async (e) => {
                    if (e.key === 'Enter' && messagesVal.trim() && messagesContact) {
                      const newMsg = {
                        id: 'msg_' + Date.now(),
                        senderId: user.id,
                        sender: 'You',
                        recipientName: messagesContact,
                        contact: messagesContact,
                        text: messagesVal.trim(),
                        time: 'Just now',
                        timestamp: new Date().toISOString()
                      };
                      setMessagesHistory(prev => ({
                        ...prev,
                        [messagesContact]: [...(prev[messagesContact] || []), newMsg]
                      }));
                      setMessagesVal('');
                      try {
                        await saveMessageToAppwrite(newMsg);
                      } catch (err) {
                        toast.error('Failed to send message: ' + (err as any).message);
                      }
                    }
                  }}
                />
                <button
                  onClick={async () => {
                    if (messagesVal.trim() && messagesContact) {
                      const newMsg = {
                        id: 'msg_' + Date.now(),
                        senderId: user.id,
                        sender: 'You',
                        recipientName: messagesContact,
                        contact: messagesContact,
                        text: messagesVal.trim(),
                        time: 'Just now',
                        timestamp: new Date().toISOString()
                      };
                      setMessagesHistory(prev => ({
                        ...prev,
                        [messagesContact]: [...(prev[messagesContact] || []), newMsg]
                      }));
                      setMessagesVal('');
                      try {
                        await saveMessageToAppwrite(newMsg);
                      } catch (err) {
                        toast.error('Failed to send message: ' + (err as any).message);
                      }
                    }
                  }}
                  className="p-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'notifications' && (
        <div className="space-y-4 animate-in fade-in duration-200 max-w-4xl text-left">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-bold text-xl text-slate-800 flex items-center gap-2">
              <Bell className="w-5 h-5 text-purple-600" />
              Notifications
            </h2>
          </div>
          <div className="flex flex-col gap-3">
            {localNotifications.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl">
                <Bell className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-mono text-xs">No notifications found.</p>
              </div>
            ) : (
              localNotifications.map((notif: any) => (
                <div 
                  key={notif.id} 
                  className={`p-4 rounded-xl border flex items-start gap-4 transition-colors ${
                    !notif.read ? 'bg-purple-50/50 border-purple-200' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className={`p-2 rounded-full ${!notif.read ? 'bg-purple-100 text-purple-600' : 'bg-slate-100 text-slate-500'}`}>
                    <Bell className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-slate-800 text-sm">{notif.title}</h4>
                      <span className="text-[9px] text-slate-400 font-mono whitespace-nowrap">{notif.timestamp || notif.createdAt}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{notif.message}</p>
                    {!notif.read && (
                      <button
                        onClick={() => onMarkNotificationRead && onMarkNotificationRead(notif.id)}
                        className="mt-3 text-[10px] font-bold font-mono text-purple-600 hover:text-purple-700 cursor-pointer"
                      >
                        Mark as Read
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeSubTab === 'applications' && (
        <div className="space-y-4 animate-in fade-in duration-200 max-w-5xl text-left">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-bold text-xl text-slate-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-purple-600" />
              My Reserve Positions (Applications)
            </h2>
          </div>
          <div className="flex flex-col gap-4">
            {applications.filter(a => a.applicantId === user.id).length === 0 ? (
              <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl">
                <FileText className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-mono text-xs">You have not reserved any positions yet.</p>
                <button 
                  onClick={() => onNavigate('explore')}
                  className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg text-xs font-bold font-mono cursor-pointer"
                >
                  Explore Projects
                </button>
              </div>
            ) : (
              applications.filter(a => a.applicantId === user.id).map(app => {
                const proj = projects.find(p => p.id === app.projectId);
                return (
                  <div key={app.id} className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col md:flex-row gap-5 items-start">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className={`px-2 py-1 rounded text-[9px] font-bold font-mono uppercase ${
                          app.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' :
                          app.status === 'Rejected' ? 'bg-rose-100 text-rose-700' :
                          'bg-amber-100 text-amber-700'
                        }`}>
                          {app.status}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">{(app as any).createdAt}</span>
                      </div>
                      <h4 className="font-bold text-slate-800 mb-1">{proj?.title || 'Unknown Project'}</h4>
                      <p className="text-xs text-slate-500 mb-3">{(app as any).coverLetter}</p>
                      
                      <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <div>
                          <span className="block text-[9px] font-bold text-slate-400 font-mono uppercase mb-0.5">Payment Status</span>
                          <span className={`font-semibold text-xs ${app.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
                            {app.paymentStatus}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[9px] font-bold text-slate-400 font-mono uppercase mb-0.5">Project Lead Name</span>
                          <span className="font-semibold text-xs text-slate-700">
                            {proj?.ownerName || 'Unknown'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ==================== 5. BANK WITHDRAWAL OVERLAY ==================== */}
      {isWithdrawModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans text-left">
          <form
            onSubmit={handleRequestWithdrawal}
            className="bg-white border border-slate-200 shadow-2xl rounded-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-sm text-slate-800 font-sans">Secure Cooperative Earning Cashout</h3>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">Celesté Research Escrow Network</p>
              </div>
              <button
                type="button"
                onClick={() => setIsWithdrawModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold font-mono px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4">
              <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 text-left">
                <span className="text-[9px] font-mono font-bold text-purple-600 uppercase tracking-widest block mb-0.5">
                  Available Wallet Balance
                </span>
                <span className="font-display font-black text-xl text-purple-950 font-mono">₹{(walletBalance || 0).toLocaleString('en-IN')}</span>
                <p className="text-[9px] text-slate-500 leading-normal mt-1 leading-normal font-mono">
                  Funds represent your net 70% share from cooperative scholar slots escrow payments on your hosted studies.
                </p>
              </div>

              <div className="flex flex-col gap-1 font-sans">
                <label className="text-[10px] font-bold text-slate-500 uppercase font-mono">Withdrawal Amount (INR)</label>
                <input
                  type="number"
                  min={1}
                  max={walletBalance}
                  required
                  value={withdrawAmount || ''}
                  onChange={(e) => setWithdrawAmount(parseInt(e.target.value) || 0)}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-semibold text-slate-800 outline-none"
                  placeholder="₹ Amount to withdraw"
                />
              </div>

              <div className="flex flex-col gap-1 font-sans">
                <label className="text-[10px] font-bold text-slate-500 uppercase font-mono">Target Bank Name</label>
                <input
                  type="text"
                  required
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 outline-none font-sans"
                  placeholder="e.g. State Bank of India, HDFC Bank"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 font-sans">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase font-mono">Account Number</label>
                  <input
                    type="password"
                    required
                    value={accountNo}
                    onChange={(e) => setAccountNo(e.target.value)}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-semibold text-slate-800 outline-none"
                    placeholder="Account Number"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase font-mono">IFSC Code</label>
                  <input
                    type="text"
                    required
                    value={ifscCode}
                    onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-semibold text-slate-800 outline-none"
                    placeholder="IFSC Code"
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3 font-mono">
              <button
                type="button"
                onClick={() => setIsWithdrawModalOpen(false)}
                className="px-4 py-2 text-slate-500 hover:text-slate-800 text-xs font-bold rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg shadow-sm cursor-pointer"
              >
                Withdraw to Bank
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== 6. TAX INVOICE OVERLAY PREVIEW ==================== */}
      {activeInvoiceTx && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans text-left">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl max-w-lg w-full flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Overlay Header */}
            <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <span className="text-[10px] font-bold font-mono text-purple-600 uppercase tracking-widest">
                TAX INVOICE PREVIEW
              </span>
              <button
                onClick={() => setActiveInvoiceTx(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-mono font-bold bg-slate-100 px-2 py-0.5 rounded cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            {/* Document Paper */}
            <div className="p-6 bg-slate-50/50 flex-1 overflow-y-auto font-sans">
              <div className="p-6 bg-white rounded-xl border border-slate-200/80 shadow-md flex flex-col gap-4">
                <div className="flex justify-between items-start pb-4 border-b border-slate-200 font-sans">
                  <div>
                    <span className="font-display font-bold text-slate-900 text-sm">CELESTÉ R&D PVT. LTD.</span>
                    <p className="text-[9px] text-slate-500 mt-0.5 leading-normal font-sans">
                      GSTIN: 27AAAAA1111A1Z1<br />
                      Bengaluru Research Corridor, India
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] font-bold font-mono text-purple-600 uppercase tracking-wider block bg-purple-50 px-2 py-0.5 rounded">
                      TAX INVOICE
                    </span>
                    <p className="text-[10px] text-slate-600 font-mono mt-1">
                      No: {activeInvoiceTx.invoiceNo}<br />
                      Date: {activeInvoiceTx.date}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-[11px] py-1 font-sans">
                  <div>
                    <span className="font-bold text-slate-400 font-mono block uppercase">BILL TO</span>
                    <span className="font-bold text-slate-800 block mt-0.5 font-sans">{activeInvoiceTx.billingName}</span>
                    <span className="text-slate-500 font-mono block">Registered Scholar</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-400 font-mono block uppercase">ESCROW REGISTRATION</span>
                    <span className="text-slate-600 font-mono block mt-0.5 break-all">TX_{activeInvoiceTx.id}</span>
                    <span className="text-emerald-600 font-bold block mt-0.5 uppercase font-mono text-[9px] bg-emerald-50 w-fit px-1.5 py-0.2 rounded">
                      STATUS: {activeInvoiceTx.status === 'Refunded' ? 'REFUNDED' : 'PAID & ESCROWED'}
                    </span>
                  </div>
                </div>

                <table className="w-full text-left text-[11px] border-y border-slate-200 py-2 font-sans">
                  <thead>
                    <tr className="text-slate-400 font-mono">
                      <th className="pb-1.5 font-semibold">Scholarly Service Item</th>
                      <th className="pb-1.5 font-semibold text-right">Support Fee (INR)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100 last:border-0 font-sans">
                      <td className="py-2">
                        <span className="font-bold text-slate-800 block font-sans">{activeInvoiceTx.projectTitle}</span>
                        <span className="text-[9px] text-slate-400 block font-mono mt-0.5">Platform slot & researcher mentorship access fee</span>
                      </td>
                      <td className="py-2 text-right font-mono font-semibold text-slate-800">₹{(activeInvoiceTx.amount || 0).toLocaleString('en-IN')}</td>
                    </tr>
                  </tbody>
                </table>

                <div className="flex flex-col gap-1.5 self-end w-56 font-mono text-[11px] text-slate-600">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-semibold">₹{Math.round((activeInvoiceTx.amount || 0) / 1.18).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST Tax (18% inclusive):</span>
                    <span className="font-semibold">₹{Math.round((activeInvoiceTx.amount || 0) - ((activeInvoiceTx.amount || 0) / 1.18)).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="h-px bg-slate-200 my-1" />
                  <div className="flex justify-between font-bold text-slate-900 text-xs">
                    <span>Total Support Amount:</span>
                    <span className={activeInvoiceTx.status === 'Refunded' ? 'text-rose-600 line-through' : 'text-purple-600'}>
                      ₹{(activeInvoiceTx.amount || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-[9px] text-slate-400 font-mono">
                  <span>Project Lead Share (): ₹{(activeInvoiceTx.earnings || 0).toLocaleString('en-IN')}</span>
                  <span>Initial Deposit: ₹{(activeInvoiceTx.platformFee || 0).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Overlay Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3 font-mono">
              <button
                onClick={() => toast.success(`Tax Invoice ${activeInvoiceTx.invoiceNo} saved as PDF successfully!`)}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer shadow-sm"
              >
                <Download className="w-3.5 h-3.5" /> Save PDF Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 7. OFFICIAL RECEIPT OVERLAY PREVIEW ==================== */}
      {activeReceiptTx && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans text-left">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl max-w-lg w-full flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Overlay Header */}
            <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <span className="text-[10px] font-bold font-mono text-purple-600 uppercase tracking-widest">
                OFFICIAL ESCROW RECEIPT PREVIEW
              </span>
              <button
                onClick={() => setActiveReceiptTx(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-mono font-bold bg-slate-100 px-2 py-0.5 rounded cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            {/* Document Receipt Paper */}
            <div className="p-6 bg-slate-50/50 flex-1 overflow-y-auto font-sans">
              <div className="p-6 bg-white rounded-xl border border-dashed border-slate-300 shadow-md flex flex-col gap-4">
                <div className="text-center border-b border-slate-200 pb-4 flex flex-col items-center font-sans">
                  <span className="font-display font-bold text-slate-900 text-md tracking-tight">CELESTÉ COOPERATIVE NETWORK</span>
                  <span className="text-[9px] font-bold font-mono text-slate-400 uppercase tracking-widest block mt-0.5">
                    Official Escrow Transaction Receipt
                  </span>
                </div>

                <div className="text-[11px] text-slate-600 flex flex-col gap-3 font-mono">
                  <div className="flex justify-between border-b border-slate-100 pb-1.5">
                    <span>Receipt Number:</span>
                    <span className="font-bold text-slate-800">REC-2026-00{activeReceiptTx.id.slice(-4)}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-1.5">
                    <span>Transaction Date:</span>
                    <span className="font-bold text-slate-800">{activeReceiptTx.date}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-1.5">
                    <span>Received From:</span>
                    <span className="font-bold text-slate-800">{activeReceiptTx.billingName}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-1.5">
                    <span>Payment Channel:</span>
                    <span className="font-bold text-purple-600 font-sans">Razorpay (Secured Node)</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-1.5">
                    <span>In Support Of Study:</span>
                    <span className="font-bold text-slate-800 text-right truncate max-w-[200px] font-sans" title={activeReceiptTx.projectTitle}>
                      {activeReceiptTx.projectTitle}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-1.5">
                    <span>Tax Invoice Reference:</span>
                    <span className="font-bold text-slate-800">{activeReceiptTx.invoiceNo}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-1.5">
                    <span>Current Escrow Status:</span>
                    <span className={`font-bold uppercase ${activeReceiptTx.status === 'Refunded' ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {activeReceiptTx.status === 'Refunded' ? 'REVERTED (REFUNDED)' : 'COMPLETED'}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 text-center mt-2">
                  <span className="text-[9px] font-mono text-slate-400 block uppercase">Escrow Funds Accounted</span>
                  <span className="font-display font-black text-purple-950 text-xl block mt-0.5 font-sans">₹{(activeReceiptTx.amount || 0).toLocaleString('en-IN')}</span>
                  <span className="text-[8px] font-mono text-slate-400 block mt-1">
                    GSTIN 18% Inclusive &bull; Platform allocation: ₹{(activeReceiptTx.platformFee || 0).toLocaleString('en-IN')} 
                  </span>
                </div>

                <p className="text-[8px] text-center text-slate-400 leading-normal font-mono">
                  This receipt acts as official proof of security escrow deposit on Celesté R&D platform under Indian research cooperation covenants.
                </p>
              </div>
            </div>

            {/* Overlay Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3 font-mono">
              <button
                onClick={() => toast.success(`Official Receipt saved as PDF successfully!`)}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer shadow-sm"
              >
                <Download className="w-3.5 h-3.5" /> Save PDF Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Accept Scholar Slot Election Modal overlay */}
      {approveSelection && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden text-left animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="px-6 py-4 bg-slate-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <h3 className="font-display font-bold text-sm">Assign Study Slot & Accept Scholar</h3>
              </div>
              <button
                onClick={() => setApproveSelection(null)}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer text-sm font-bold font-mono"
              >
                ✕
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4">
              <div>
                <span className="text-[10px] font-mono font-bold text-purple-600 block uppercase">SCHOLAR APPLICANT</span>
                <span className="font-bold text-slate-900 text-sm">{approveSelection.app.applicantName}</span>
                <span className="text-xs text-slate-400 font-mono block mt-0.5">{approveSelection.app.applicantEmail}</span>
              </div>

              <div>
                <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase">STUDY TITLE</span>
                <p className="text-xs text-slate-600 font-semibold mt-0.5">{approveSelection.proj.title}</p>
              </div>

              <div className="h-px bg-slate-100 my-1" />

              <div>
                <label className="text-[10px] font-mono font-bold text-slate-700 uppercase tracking-wider block mb-2">
                  Select Collaboration Seat Slot
                </label>
                
                {/* Loop through slots */}
                {approveSelection.proj.slotsDetails && approveSelection.proj.slotsDetails.filter((s: any) => s.status === 'Open').length === 0 ? (
                  <div className="p-3 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-xs font-mono">
                    ⚠️ Error: There are no vacant "Open" slots left on this project. Please edit your slots matrix to add or open a slot before accepting new scholars.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 max-h-52 overflow-y-auto pr-1">
                    {approveSelection.proj.slotsDetails?.filter((s: any) => s.status === 'Open').map((slot) => (
                      <div 
                        key={slot.id}
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex justify-between items-center ${
                          selectedSlotId === slot.id 
                            ? 'bg-purple-50 border-purple-500 shadow-sm' 
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div>
                          <span className="font-bold text-xs text-slate-800 block">{slot.title}</span>
                          <span className="text-[10px] text-slate-400 font-mono">Slot ID: {slot.id}</span>
                        </div>
                        <span className="text-xs font-bold font-mono text-purple-600">
                          {formatCompensation(approveSelection.proj)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3 font-mono">
              <button
                onClick={() => setApproveSelection(null)}
                className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-lg border border-slate-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const slot = approveSelection.proj.slotsDetails?.find((s: any) => s.id === selectedSlotId);
                  if (!slot) {
                    toast.info('Please select a valid Open slot to proceed.');
                    return;
                  }
                  onApproveApplication(approveSelection.app.id, slot.id, slot.title);
                  setApproveSelection(null);
                }}
                disabled={!selectedSlotId}
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-all cursor-pointer shadow-md shadow-purple-500/10"
              >
                Confirm Accept & Send Offer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 text-center animate-in zoom-in-95 duration-150">
            <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-4" />
            <h3 className="font-display font-bold text-lg text-slate-800 mb-2">Are you sure?</h3>
            <p className="text-sm text-slate-600 mb-6">{confirmAction.message}</p>
            <div className="flex items-center justify-center gap-3 font-mono">
              <button
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  confirmAction.onConfirm();
                  setConfirmAction(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-colors shadow-md shadow-rose-500/20 cursor-pointer"
              >
                Yes, Proceed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
