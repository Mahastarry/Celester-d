import re
with open('src/App.tsx', 'r') as f:
    code = f.read()
code = code.replace("setActiveView('login'); // Redirect to login page if no session exists", "setActiveView(prev => prev === 'dashboard' || prev === 'publish' || prev === 'checkout' ? 'landing' : prev);")
code = code.replace("setActiveView('login');", "")
with open('src/App.tsx', 'w') as f:
    f.write(code)
print("done")
