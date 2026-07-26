import { UserProfile } from '../types';

export type VerificationStatus = 'INCOMPLETE' | 'PENDING' | 'VERIFIED';

export interface VerificationValidationResult {
  isEligible: boolean;
  status: VerificationStatus;
  isVerified: boolean;
  missingFields: string[];
  invalidLinks: string[];
  scholarUrlError?: string;
  message?: string;
}

export const GOOGLE_SCHOLAR_REGEX = /^(?:https?:\/\/)?(?:[a-z0-9-]+\.)*scholar\.google\.[a-z.]+\/citations\?(?:[^&]*&)*user=([a-zA-Z0-9_\-]+)/i;

export interface ScholarValidationResult {
  isValid: boolean;
  userId?: string;
  error?: string;
}

/**
 * Validates a Google Scholar URL according to strict rules:
 * 1. Must belong to scholar.google.com (or scholar.google.* country domains)
 * 2. Follow the correct Google Scholar profile format (citations?user=...)
 * 3. Reject empty, placeholder, broken, or fake user IDs/links
 */
export function validateGoogleScholarUrl(url?: string): ScholarValidationResult {
  if (!url || !url.trim()) {
    return { isValid: true }; // Optional field if omitted
  }

  const trimmed = url.trim();
  const lower = trimmed.toLowerCase();

  // Rejection placeholders and common fake patterns
  const invalidPatterns = [
    'example.com',
    'user=1234567890',
    'user=xyz',
    'user=12345',
    'user=abc',
    'user=yourid',
    'user=user_id',
    'user=your_id',
    'scholar.google.com/citations?user=1234567890',
    'scholar.google.com/citations?user=xyz',
    'scholar.google.com/citations?user=yourid',
    'scholar.google.com/citations?user=user_id'
  ];

  for (const pattern of invalidPatterns) {
    if (lower.includes(pattern)) {
      return { isValid: false, error: 'Placeholder or fake Google Scholar links are rejected.' };
    }
  }

  // Regex validation against Google Scholar profile URL pattern
  const match = trimmed.match(GOOGLE_SCHOLAR_REGEX);
  if (!match) {
    return {
      isValid: false,
      error: 'URL must belong to scholar.google.com and follow the profile format: scholar.google.com/citations?user=...'
    };
  }

  const userId = match[1];
  const invalidUserIds = ['1234567890', '12345', 'xyz', 'abc', 'test', 'fake', '000000', '123456', 'your_id', 'userid', 'user_id'];
  if (invalidUserIds.includes(userId.toLowerCase())) {
    return { isValid: false, error: 'Placeholder or fake Google Scholar user IDs are rejected.' };
  }

  return { isValid: true, userId };
}

/**
 * Validates a user profile against ALL required Personal and Academic information.
 * Returns completeness, eligibility, missing fields, and computed verification status.
 */
export function validateUserVerification(user?: Partial<UserProfile> | null): VerificationValidationResult {
  if (!user) {
    return {
      isEligible: false,
      status: 'INCOMPLETE',
      isVerified: false,
      missingFields: ['User Profile Data'],
      invalidLinks: [],
      message: 'Complete your profile to become eligible for verification.'
    };
  }

  const missingFields: string[] = [];
  const invalidLinks: string[] = [];

  // Required Personal Information
  // 1. Full Name
  const name = (user.name || '').trim();
  if (!name || name.length < 2 || ['user', 'scholar', 'anonymous', 'guest', 'unnamed'].includes(name.toLowerCase())) {
    missingFields.push('Full Name');
  }

  // 2. Profile Picture
  const avatar = (user.avatar || user.profilePicture || '').trim();
  if (!avatar) {
    missingFields.push('Profile Picture');
  }

  // 3. Bio
  const bio = (user.bio || '').trim();
  if (!bio || bio.length < 5) {
    missingFields.push('Bio');
  }

  // 4. Institution / Organization (Academic Affiliation)
  const institution = (user.institution || '').trim();
  if (!institution || institution.length < 2) {
    missingFields.push('Institution / Academic Affiliation');
  }

  // 5. Country
  const country = (user.country || '').trim();
  if (!country || country.length < 2) {
    missingFields.push('Country');
  }

  // 6. Research Interests
  const researchInterests = user.researchInterests || [];
  if (!Array.isArray(researchInterests) || researchInterests.length === 0 || researchInterests.every(i => !i.trim())) {
    missingFields.push('Research Interests');
  }

  // 7. Skills
  const skills = user.skills || [];
  if (!Array.isArray(skills) || skills.length === 0 || skills.every(s => !s.trim())) {
    missingFields.push('Skills');
  }

  // Required Academic Information
  // 8. Education Details
  const education = (user.education || '').trim();
  if (!education || education.length < 2) {
    missingFields.push('Education Details');
  }

  // 9. Google Scholar Profile (Optional, but if provided MUST be valid)
  let scholarUrlError: string | undefined;
  if (user.googleScholar && user.googleScholar.trim()) {
    const scholarCheck = validateGoogleScholarUrl(user.googleScholar);
    if (!scholarCheck.isValid) {
      invalidLinks.push('Google Scholar Profile URL');
      scholarUrlError = scholarCheck.error;
    }
  }

  const isProfileComplete = missingFields.length === 0 && invalidLinks.length === 0;

  if (!isProfileComplete) {
    return {
      isEligible: false,
      status: 'INCOMPLETE',
      isVerified: false,
      missingFields,
      invalidLinks,
      scholarUrlError,
      message: 'Complete your profile to become eligible for verification.'
    };
  }

  // Only if profile is complete and validated can user achieve VERIFIED or PENDING status
  const isVerified = user.scholarVerifiedStatus === 'Verified Researcher' || user.verificationStatus === 'VERIFIED';

  return {
    isEligible: true,
    status: isVerified ? 'VERIFIED' : 'PENDING',
    isVerified,
    missingFields: [],
    invalidLinks: [],
    message: isVerified ? 'Profile verified.' : 'Profile complete and ready for verification.'
  };
}
