import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Remove CheckoutPage import
code = re.sub(r"import CheckoutPage from '\./components/CheckoutPage';\n", "", code)

# Remove CheckoutPage usage
code = re.sub(r"\{activeView === 'checkout'.*?\}\)\s*\}", "", code, flags=re.DOTALL)

with open('src/App.tsx', 'w') as f:
    f.write(code)
print("done")
