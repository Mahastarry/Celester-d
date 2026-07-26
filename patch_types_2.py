import re

with open('src/types.ts', 'r') as f:
    code = f.read()

code = code.replace("  publicationGoal: string;", "  publicationGoal: string;\n  status?: string;")
with open('src/types.ts', 'w') as f:
    f.write(code)
print("done")
