import re
with open('src/App.tsx', 'r') as f:
    code = f.read()
code = code.replace("} else {\n          setActiveView('landing');", "} else {\n          if (window.location.pathname !== '/pricing') { setActiveView('landing'); }")
code = code.replace("setActiveView('dashboard');", "if (window.location.pathname !== '/pricing') { setActiveView('dashboard'); }")
with open('src/App.tsx', 'w') as f:
    f.write(code)
print("done")
