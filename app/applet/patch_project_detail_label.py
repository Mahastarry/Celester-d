with open('/app/applet/src/components/ProjectDetailView.tsx', 'r') as f:
    code = f.read()

# Replace uppercase label
code = code.replace("COMPENSATION TYPE", "COLLABORATION TERMS")

with open('/app/applet/src/components/ProjectDetailView.tsx', 'w') as f:
    f.write(code)
print("done")
