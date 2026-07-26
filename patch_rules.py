import re

with open('firestore.rules', 'r') as f:
    code = f.read()

code = code.replace("allow read: if true;", "allow read: if isSignedIn();")

with open('firestore.rules', 'w') as f:
    f.write(code)
print("done")
