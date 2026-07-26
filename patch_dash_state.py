import re

with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

state_declarations = """  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');
  const [profileBio, setProfileBio] = useState(user.bio || '');
  const [profileInstitution, setProfileInstitution] = useState(user.institution || '');
  const [profileSkills, setProfileSkills] = useState((user.skills || []).join(', '));"""

if "const [profileBio" not in code:
    code = code.replace("  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');", state_declarations)
    print("State injected!")
else:
    print("State already exists")

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)
