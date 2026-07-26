with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

bad_state = "const [editCompensationType, setEditCompensationType] = useState<string>('Paid');"
good_state = "const [editCompensationType, setEditCompensationType] = useState<string>('Paid Opportunity');"

code = code.replace(bad_state, good_state)

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)
print("done")
