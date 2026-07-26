with open('src/App.tsx', 'r') as f:
    code = f.read()

bad_merged = """          const mergedProfile: UserProfile = {
            id: firebaseUser.uid,
            userId: firebaseUser.uid,
            firebaseUid: firebaseUser.uid,
            name: (profile && profile.name) || firebaseUser.displayName || 'Verified Scholar',
            email: (profile && profile.email) || firebaseUser.email || '',
            avatar: (profile && profile.avatar) || '/default_avatar.jpg',
            role: (profile && profile.role) || 'Collaborator',
            isVerified: true,
            skills: (profile && profile.skills) || ['Python', 'Data Science', 'Machine Learning'],
            reputationScore: (profile && profile.reputationScore) || 0,
            institution: (profile && profile.institution) || 'Verified Scholar',
            membershipType: (profile && profile.membershipType) || 'Explorer',
            upiId: (profile && profile.upiId) || '',
            razorpayMe: (profile && profile.razorpayMe) || '',
            createdAt: (profile && profile.createdAt) || new Date().toISOString()
          };"""

good_merged = """          const mergedProfile: UserProfile = {
            id: firebaseUser.uid,
            userId: firebaseUser.uid,
            firebaseUid: firebaseUser.uid,
            name: (profile && profile.name) || firebaseUser.displayName || 'Verified Scholar',
            email: (profile && profile.email) || firebaseUser.email || '',
            avatar: (profile && profile.avatar) || '/default_avatar.jpg',
            role: (profile && profile.role) || 'Collaborator',
            isVerified: true,
            skills: (profile && profile.skills) || ['Python', 'Data Science', 'Machine Learning'],
            reputationScore: (profile && profile.reputationScore) || 0,
            institution: (profile && profile.institution) || 'Verified Scholar',
            membershipType: (profile && profile.membershipType) || 'Explorer',
            subscriptionTier: (profile && profile.subscriptionTier) || 'Explorer',
            subscriptionStatus: (profile && profile.subscriptionStatus) || 'INACTIVE',
            subscriptionStartDate: (profile && profile.subscriptionStartDate),
            subscriptionEnd: (profile && profile.subscriptionEnd),
            paymentId: (profile && profile.paymentId),
            orderId: (profile && profile.orderId),
            upiId: (profile && profile.upiId) || '',
            razorpayMe: (profile && profile.razorpayMe) || '',
            createdAt: (profile && profile.createdAt) || new Date().toISOString()
          };"""

code = code.replace(bad_merged, good_merged)
with open('src/App.tsx', 'w') as f:
    f.write(code)
print("done")
