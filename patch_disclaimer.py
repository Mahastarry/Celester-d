import re

with open('src/components/ExploreView.tsx', 'r') as f:
    code = f.read()

old_text = "I acknowledge that payment of the collaboration support fee covers administrative access and laboratory mentorship. I explicitly recognize that <span className=\"font-semibold text-slate-900\">payment does not buy authorship or guarantee publication</span>, which are earned strictly through merit-based scholarly contributions matching publisher guidelines."
new_text = "I acknowledge that any collaboration-related fees or arrangements are independent agreements between collaborators. <span className=\"font-semibold text-slate-900\">Payment does not guarantee authorship, publication, or preferential treatment</span>, which are awarded solely on the basis of meaningful contributions."

if old_text in code:
    code = code.replace(old_text, new_text)
    with open('src/components/ExploreView.tsx', 'w') as f:
        f.write(code)
    print("Replaced!")
else:
    print("Could not find the text to replace.")
