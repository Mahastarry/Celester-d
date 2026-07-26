with open('server.ts', 'r') as f:
    code = f.read()

code = code.replace(
    "const offerId = paymentEntity.notes?.offerId;\n\n          if (offerId) {",
    "const offerId = paymentEntity.notes?.offerId;\n          const email = paymentEntity.email;\n\n          if (offerId) {"
)

code = code.replace(
    "import { initializeApp } from 'firebase/app';",
    "import { initializeApp } from 'firebase/app';\nimport { collection, query, where, limit, getDocs, doc, updateDoc } from 'firebase/firestore';"
)

with open('server.ts', 'w') as f:
    f.write(code)
print("done")
