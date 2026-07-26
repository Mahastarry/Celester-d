import re

with open('server.ts', 'r') as f:
    code = f.read()

code = code.replace("Upgrade your plan to continue.", "Upgrade your subscription to continue.")

with open('server.ts', 'w') as f:
    f.write(code)
print("done")
