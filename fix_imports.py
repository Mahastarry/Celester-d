with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

if 'Crown' not in code[:1000]:
    code = code.replace("} from 'lucide-react';", "  Crown,\n} from 'lucide-react';")
    with open('src/components/DashboardView.tsx', 'w') as f:
        f.write(code)
print("done")
