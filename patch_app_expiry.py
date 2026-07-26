import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# First find where to inject
old_code = """          if (!profile) {
            // Create user profile if it doesn't exist in Appwrite
            profile = {
              id: firebaseUser.uid,
              userId: firebaseUser.uid,
              firebaseUid: firebaseUser.uid,
              name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || 'Verified Scholar',
              email: firebaseUser.email || '',
              avatar: '/default_avatar.jpg',
              role: 'Collaborator',
              isVerified: true,
              skills: ['Python', 'Data Science', 'Machine Learning'],
              reputationScore: 0,
              institution: 'Verified Scholar',
              membershipType: 'Explorer',
              upiId: '',
              razorpayMe: '',
              createdAt: new Date().toISOString()
            };
            await saveUserProfile(firebaseUser.uid, profile);
          }"""

new_code = """          if (!profile) {
            // Create user profile if it doesn't exist in Appwrite
            profile = {
              id: firebaseUser.uid,
              userId: firebaseUser.uid,
              firebaseUid: firebaseUser.uid,
              name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || 'Verified Scholar',
              email: firebaseUser.email || '',
              avatar: '/default_avatar.jpg',
              role: 'Collaborator',
              isVerified: true,
              skills: ['Python', 'Data Science', 'Machine Learning'],
              reputationScore: 0,
              institution: 'Verified Scholar',
              membershipType: 'Explorer',
              upiId: '',
              razorpayMe: '',
              createdAt: new Date().toISOString()
            };
            await saveUserProfile(firebaseUser.uid, profile);
          } else {
            // Check subscription expiration
            if (profile.subscriptionExpiryDate) {
              const expiryDate = new Date(profile.subscriptionExpiryDate);
              const now = new Date();
              if (now > expiryDate) {
                profile.membershipType = 'Explorer';
                profile.isProMember = false;
                profile.subscriptionExpiryDate = undefined;
                profile.subscriptionStartDate = undefined;
                profile.subscriptionStatus = 'EXPIRED';
                await saveUserProfile(firebaseUser.uid, profile);
              }
            }
          }"""

code = code.replace(old_code, new_code)

with open('src/App.tsx', 'w') as f:
    f.write(code)

