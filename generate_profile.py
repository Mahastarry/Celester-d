import re

with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

start_tag = "{activeSubTab === 'profile' && ("
end_tag_regex = r"          </div>\n        \)}\s*\{editingProject && \("

start_idx = code.find(start_tag)
match = re.search(end_tag_regex, code)

if start_idx != -1 and match:
    end_idx = match.start() + len("          </div>\n        )}")
    
    new_profile = """{activeSubTab === 'profile' && (
        <div className="space-y-8 max-w-5xl font-sans text-left animate-in fade-in duration-200" id="profile-management-hub">
          {profileSuccessMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl flex items-center gap-3 text-sm font-semibold animate-pulse shadow-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span>{profileSuccessMsg}</span>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm relative p-6">
            <div className="flex flex-col md:flex-row gap-8 items-start">
              {/* Avatar Section */}
              <div className="flex flex-col items-center gap-4">
                <div className="relative group w-32 h-32 rounded-full border-4 border-white overflow-hidden bg-slate-100 shadow-md">
                  <img 
                    src={getAvatarUrl(user.avatar || '')} 
                    alt="User Avatar" 
                    className="w-full h-full object-cover" 
                  />
                </div>
                <div className="text-center">
                  <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
                  <p className="text-sm text-slate-500">{user.email}</p>
                </div>
                <div className="bg-purple-50 text-purple-700 px-4 py-1.5 rounded-full text-xs font-bold border border-purple-100">
                  Tier: {user.subscriptionTier || user.membershipType || 'Explorer'}
                </div>
              </div>

              {/* Editable Details Section */}
              <div className="flex-1 w-full space-y-5">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Profile Information</h3>
                </div>

                <div className="grid grid-cols-1 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Bio</label>
                    <textarea 
                      value={profileBio}
                      onChange={(e) => setProfileBio(e.target.value)}
                      placeholder="Tell us about your research interests..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-purple-400 focus:bg-white transition-colors min-h-[100px]"
                    />
                  </div>
                  
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Institution / Organization</label>
                    <input 
                      type="text"
                      value={profileInstitution}
                      onChange={(e) => setProfileInstitution(e.target.value)}
                      placeholder="e.g. Stanford University"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-purple-400 focus:bg-white transition-colors"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Skills & Expertise (comma separated)</label>
                    <input 
                      type="text"
                      value={profileSkills}
                      onChange={(e) => setProfileSkills(e.target.value)}
                      placeholder="e.g. Python, Data Analysis, CRISPR"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-purple-400 focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button 
                    onClick={() => {
                      if (onUpdateProfile) {
                        onUpdateProfile({
                          bio: profileBio,
                          institution: profileInstitution,
                          skills: profileSkills.split(',').map((s: string) => s.trim()).filter(Boolean)
                        });
                        setProfileSuccessMsg('Profile updated successfully.');
                        setTimeout(() => setProfileSuccessMsg(''), 3000);
                      }
                    }}
                    className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm rounded-xl shadow-md shadow-purple-600/20 transition-all cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Published Projects</span>
              <span className="text-3xl font-bold text-slate-900">{projects.filter((p: any) => p.ownerId === user.id && p.status !== 'DELETED').length}</span>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Collaborations</span>
              <span className="text-3xl font-bold text-slate-900">{applications.filter((a: any) => (a.applicantId === user.id || a.ownerId === user.id) && (a.status === 'ACTIVE' || a.status === 'RESERVED')).length}</span>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Historical Collaborations</span>
              <span className="text-3xl font-bold text-slate-900">{applications.filter((a: any) => (a.applicantId === user.id || a.ownerId === user.id) && a.status === 'COMPLETED').length}</span>
            </div>
          </div>

        </div>
      )}"""
    
    code = code[:start_idx] + new_profile + code[end_idx:]
    with open('src/components/DashboardView.tsx', 'w') as f:
        f.write(code)
    print("Profile patched!")
else:
    print("Could not find boundaries")

