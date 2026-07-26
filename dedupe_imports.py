with open('server.ts', 'r') as f:
    code = f.read()

# Replace both lines with a single combined import
old_imports = """import { collection, query, where, limit, getDocs, doc, updateDoc } from 'firebase/firestore';
import { getFirestore, doc, getDoc, setDoc, collection, getDocs } from 'firebase/firestore';"""

new_import = "import { getFirestore, doc, getDoc, setDoc, collection, getDocs, query, where, limit, updateDoc } from 'firebase/firestore';"

code = code.replace(old_imports, new_import)

with open('server.ts', 'w') as f:
    f.write(code)
print("done")
