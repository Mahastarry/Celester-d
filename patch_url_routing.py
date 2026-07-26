import re
with open('src/App.tsx', 'r') as f:
    code = f.read()
code = code.replace("if (match) {", "if (path === '/pricing') { setActiveView('pricing'); } else if (match) {")
with open('src/App.tsx', 'w') as f:
    f.write(code)
print("done")
