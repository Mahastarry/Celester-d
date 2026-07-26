/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Researcher' | 'Collaborator' | 'Admin' | 'Guest';

export interface UserProfile {
  id: string;
  userId?: string;
  firebaseUid?: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  isVerified: boolean;
  membership?: string;
  profilePicture?: string;
  createdAt?: string;
  institution?: string;
  bio?: string;
  orcid?: string;
  linkedin?: string;
  skills: string[];
  reputationScore: number;
  bankName?: string;
  accountNo?: string;
  accountNumber?: string;
  ifscCode?: string;
  ifsc?: string;
  upiId?: string;
  razorpayMe?: string;
  paypal?: string;
  preferredPaymentMode?: 'UPI' | 'Bank Transfer' | 'Razorpay.me' | 'PayPal' | 'Negotiable' | string;
  paymentInstructions?: string;
  fontColor?: string;
  privacySettings?: {
    showEmail?: boolean;
    allowDirectMessages?: boolean;
    showScholarBadge?: boolean;
    publicProfile?: boolean;
  };
  bannerImage?: string;
  country?: string;
  education?: string;
  website?: string;
  verificationStatus?: 'INCOMPLETE' | 'PENDING' | 'VERIFIED';
  researchInterests?: string[];
  googleScholar?: string;
  github?: string;
  isProMember?: boolean;
  proMemberUntil?: string;
  membershipType?: 'Explorer' | 'Scholar' | 'Plus' | 'Luminary';
  subscriptionStartDate?: string;
  subscriptionExpiryDate?: string;
  subscriptionEnd?: string;
  subscriptionStatus?: 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | string;
  subscriptionTier?: 'Explorer' | 'Scholar' | 'Plus' | 'Luminary' | string;
  paymentId?: string;
  orderId?: string;
  proposalCount?: number;
  collaborationCount?: number;
  publicationsList?: { id: string; title: string; venue: string; year: number; doi?: string; link?: string }[];
  savedProjects?: string[];
  scholarVerifiedStatus?: 'Verified Researcher' | 'Pending Verification' | 'Verification Failed' | 'Unverified';
  scholarDetails?: {
    name: string;
    affiliation: string;
    verifiedEmail: string;
    citations: number;
    hIndex: number;
    i10Index: number;
    researchInterests: string[];
    numPublications: number;
    lastVerifiedAt: string;
    errorReason?: string;
  };
}

export interface Publication {
  id: string;
  title: string;
  venue: string;
  year: number;
  doi: string;
  collaborators: string[];
  status: 'Published' | 'Accepted' | 'Under Review';
  link: string;
  researchArea: string;
}

export interface ProjectMilestone {
  phase: string;
  title: string;
  description: string;
  status: 'Completed' | 'In Progress' | 'Upcoming';
  duration: string;
}

export interface ProjectReview {
  id: string;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  date: string;
}

export interface ProjectFile {
  id: string;
  name: string;
  size: string;
  uploadedBy: string;
  uploadedAt: string;
  category: 'Dataset' | 'Draft' | 'Literature' | 'Code';
}

export interface ResearchProject {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  researchArea: string;
  ownerId: string;
  ownerName: string;
  ownerAvatar: string;
  isOwnerVerified: boolean;
  rating: number;
  openSlots: number;
  duration: string;
  price?: number;
  compensationType?: 'Volunteer' | 'Paid Opportunity' | 'Revenue Share' | 'Equity' | 'Academic Credit' | 'Negotiable';
  costAmount?: string;
  paymentMethod?: 'UPI' | 'Bank Transfer' | 'Negotiable' | string;
  ownerUpiId?: string;
  ownerBankDetails?: {
    bankName?: string;
    accountNo?: string;
    ifscCode?: string;
  };
  paymentInstructions?: string;
  collaborationFee?: number;
  feeStructure?: 'Fixed' | 'Range' | 'Hourly' | 'Negotiable' | 'Unpaid' | string;
  fixedFeeAmount?: string;
  minFeeAmount?: string;
  maxFeeAmount?: string;
  hourlyRateAmount?: string;
  requiredSkills: string[];
  objectives: string[];
  datasets: string[];
  publicationGoal: string;
  status?: string;
  timeline: ProjectMilestone[];
  files: ProjectFile[];
  reviews: ProjectReview[];
  faqs: { question: string; answer: string }[];
  editHistory?: { id: string; timestamp: string; authorName: string; summary: string; changes: string[] }[];
  slotsDetails?: { 
    id: string; 
    title: string; 
    price?: number; 
    fee?: string;
    status: 'Open' | 'Reserved' | 'Joined' | 'Filled'; 
    assignedToName?: string;
    description?: string;
    positions?: number;
    contribution?: string;
  }[];
  adminStatus?: 'Approved' | 'Rejected' | 'Pending';
  allowedPaymentMethods?: string[];
  paymentHandle?: string;
  sharePaymentDetails?: boolean;
  
  // Advanced Research Categorization
  contentType?: 'Research Papers' | 'Books' | 'Patents' | 'Conference Papers' | 'Journals';
  
  // Dynamic metrics for sorting/discovery
  viewsCount?: number;
  bookmarkCount?: number;
  applicationsCount?: number;
  discussionsCount?: number;
  createdAt?: string;
}

export interface ProjectApplication {
  id: string;
  projectId: string;
  projectTitle: string;
  applicantId: string;
  applicantName: string;
  applicantAvatar: string;
  applicantEmail: string;
  orcid?: string;
  linkedin?: string;
  proposalBrief: string;
  resumeUrl?: string;
  fitReason?: string;
  status: 'PENDING' | 'PLATFORM_FEE_PENDING' | 'PLATFORM_FEE_PAID' | 'OWNER_PAYMENT_PENDING' | 'OWNER_PAYMENT_SUBMITTED' | 'ACTIVE' | 'COMPLETED' | string;
  appliedAt: string;
  paymentStatus: 'Unpaid' | 'Paid' | 'PENDING_PAYMENT' | 'PLATFORM_FEE_PAID' | 'UPI_UNLOCKED' | 'OWNER_PAYMENT_PENDING' | 'OWNER_PAYMENT_SUBMITTED' | 'ACTIVE' | 'COMPLETED' | string;
  paymentAmount?: number;
  slotId?: string;
  slotTitle?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  step1Status?: 'Unpaid' | 'Paid';
  step1Amount?: number;
  step1PaymentId?: string;
  step1Method?: string;
  step2Status?: 'Unpaid' | 'Paid';
  step2Amount?: number;
  step2PaymentId?: string;
  step2Method?: string;
  proofUrl?: string;
  proofTxId?: string;
  proofUploadedAt?: string;
  applicantConfirmedStart?: boolean;
  ownerConfirmedStart?: boolean;
}

export interface DiscussionPost {
  id: string;
  projectId: string;
  authorName: string;
  authorAvatar: string;
  authorRole: string;
  content: string;
  timestamp: string;
  replies?: {
    id: string;
    authorName: string;
    authorAvatar: string;
    content: string;
    timestamp: string;
  }[];
}

export interface PaymentTransaction {
  id: string;
  projectId: string;
  projectTitle: string;
  amount: number;
  platformFee: number;
  earnings: number;
  status: 'Success' | 'Pending' | 'Refunded';
  paymentMethod: 'UPI' | 'Credit Card' | 'Debit Card' | 'Net Banking' | 'Wallet';
  date: string;
  invoiceNo: string;
  billingName: string;
}

export interface ScheduledMeeting {
  id: string;
  projectId?: string;
  projectTitle?: string;
  title: string;
  date: string;
  time: string;
  duration: string;
  link: string;
  attendees: string[];
}

export interface NotificationItem {
  id: string;
  userId?: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'alert' | 'message';
  timestamp: string;
  read: boolean;
}

export function getAvatarUrl(avatar: string | undefined | null): string {
  if (!avatar) return '/default_avatar.jpg';
  const isOldDefault = 
    avatar.includes('images.unsplash.com/photo-1535713875002-d1d0cf377fde') ||
    avatar.includes('avatars/initials');
  if (isOldDefault) {
    return '/default_avatar.jpg';
  }
  return avatar;
}

export function formatCompensation(
  proj?: { 
    compensationType?: string; 
    costAmount?: string | number; 
    fee?: string | number; 
    price?: number; 
    slotsDetails?: { price?: number; fee?: string; costAmount?: string }[];
    feeStructure?: 'Fixed' | 'Range' | 'Hourly' | 'Negotiable' | 'Unpaid' | string;
    fixedFeeAmount?: string | number;
    minFeeAmount?: string | number;
    maxFeeAmount?: string | number;
    hourlyRateAmount?: string | number;
  } | null,
  options?: { showAmount?: boolean }
): string {
  if (!proj) return 'Negotiable';

  if (proj.feeStructure) {
    const structure = proj.feeStructure;
    if (structure === 'Fixed') {
      const amt = proj.fixedFeeAmount;
      if (amt !== undefined && amt !== null && String(amt).trim() !== '') {
        const val = String(amt).trim();
        const formatted = /^\d[\d,.]*$/.test(val) ? `₹${parseFloat(val.replace(/,/g, '')).toLocaleString('en-IN')}` : (val.startsWith('₹') ? val : `₹${val}`);
        return `${formatted} · Fixed`;
      }
      return 'Negotiable';
    } else if (structure === 'Range') {
      const min = proj.minFeeAmount;
      const max = proj.maxFeeAmount;
      const hasMin = min !== undefined && min !== null && String(min).trim() !== '';
      const hasMax = max !== undefined && max !== null && String(max).trim() !== '';
      if (hasMin && hasMax) {
        const minVal = String(min).trim();
        const maxVal = String(max).trim();
        const formattedMin = /^\d[\d,.]*$/.test(minVal) ? `₹${parseFloat(minVal.replace(/,/g, '')).toLocaleString('en-IN')}` : (minVal.startsWith('₹') ? minVal : `₹${minVal}`);
        const formattedMax = /^\d[\d,.]*$/.test(maxVal) ? `₹${parseFloat(maxVal.replace(/,/g, '')).toLocaleString('en-IN')}` : (maxVal.startsWith('₹') ? maxVal : `₹${maxVal}`);
        return `${formattedMin} – ${formattedMax}`;
      } else if (hasMin) {
        const minVal = String(min).trim();
        const formattedMin = /^\d[\d,.]*$/.test(minVal) ? `₹${parseFloat(minVal.replace(/,/g, '')).toLocaleString('en-IN')}` : (minVal.startsWith('₹') ? minVal : `₹${minVal}`);
        return `From ${formattedMin}`;
      } else if (hasMax) {
        const maxVal = String(max).trim();
        const formattedMax = /^\d[\d,.]*$/.test(maxVal) ? `₹${parseFloat(maxVal.replace(/,/g, '')).toLocaleString('en-IN')}` : (maxVal.startsWith('₹') ? maxVal : `₹${maxVal}`);
        return `Up to ${formattedMax}`;
      }
      return 'Negotiable';
    } else if (structure === 'Hourly') {
      const amt = proj.hourlyRateAmount;
      if (amt !== undefined && amt !== null && String(amt).trim() !== '') {
        const val = String(amt).trim();
        const formatted = /^\d[\d,.]*$/.test(val) ? `₹${parseFloat(val.replace(/,/g, '')).toLocaleString('en-IN')}` : (val.startsWith('₹') ? val : `₹${val}`);
        return `${formatted}/hour`;
      }
      return 'Negotiable';
    } else if (structure === 'Negotiable') {
      return 'Negotiable';
    } else if (structure === 'Unpaid') {
      return 'Unpaid Collaboration';
    }
  }

  // Fallback for legacy items
  const type = proj.compensationType || 'Negotiable';
  let rawAmount = '';
  if (proj.costAmount !== undefined && proj.costAmount !== null && String(proj.costAmount).trim()) {
    rawAmount = String(proj.costAmount).trim();
  } else if (proj.fee !== undefined && proj.fee !== null && String(proj.fee).trim()) {
    rawAmount = String(proj.fee).trim();
  } else if (proj.price !== undefined && proj.price !== null && proj.price > 0) {
    rawAmount = `₹${proj.price.toLocaleString('en-IN')}`;
  } else if (proj.slotsDetails && proj.slotsDetails.length > 0) {
    const firstSlot = proj.slotsDetails[0];
    if (firstSlot.fee && firstSlot.fee.trim() && firstSlot.fee !== 'Free') {
      rawAmount = firstSlot.fee.trim();
    } else if (firstSlot.costAmount && firstSlot.costAmount.trim() && firstSlot.costAmount !== 'Free') {
      rawAmount = firstSlot.costAmount.trim();
    } else if (firstSlot.price && firstSlot.price > 0) {
      rawAmount = `₹${firstSlot.price.toLocaleString('en-IN')}`;
    }
  }

  if (type === 'Paid Opportunity') {
    if (rawAmount && rawAmount !== 'Free' && rawAmount !== '0') {
      const formatted = /^\d[\d,.]*$/.test(rawAmount) ? `₹${parseFloat(rawAmount.replace(/,/g, '')).toLocaleString('en-IN')}` : (rawAmount.startsWith('₹') ? rawAmount : `₹${rawAmount}`);
      return formatted;
    }
    return 'Negotiable';
  } else if (type === 'Volunteer') {
    return 'Unpaid Collaboration';
  }

  return type;
}

export function isSuperAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const sanitized = email.trim().toLowerCase();
  return sanitized === 'mahaswetakingdom@gmail' || sanitized === 'mahaswetakingdom@gmail.com' || sanitized.startsWith('mahaswetakingdom@gmail');
}

export function isSuperAdmin(user?: { email?: string | null; role?: string; membershipType?: string; subscriptionTier?: string } | null): boolean {
  if (!user) return false;
  if (user.email && isSuperAdminEmail(user.email)) return true;
  if (user.subscriptionTier === 'SUPER_ADMIN' || user.membershipType === 'SUPER_ADMIN') return true;
  return false;
}

