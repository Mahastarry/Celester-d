import re

with open('src/components/ProjectDetailView.tsx', 'r') as f:
    code = f.read()

old_btn = """<button
                onClick={() => {
                  window.history.pushState({}, '', `/checkout/${myApp.id}`);
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }}
                className="w-full text-center py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold font-mono rounded-lg transition-all cursor-pointer block mt-2 shadow-md shadow-purple-500/20 hover:shadow-purple-500/30 font-bold"
              >
                Complete Payment 💳
              </button>"""

new_btn = """<button
                onClick={() => {
                  if (onAcceptCollaboration) onAcceptCollaboration(myApp.id);
                }}
                className="w-full text-center py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold font-mono rounded-lg transition-all cursor-pointer block mt-2 shadow-md shadow-emerald-500/20 hover:shadow-emerald-500/30"
              >
                Accept Offer ✓
              </button>"""

code = code.replace(old_btn, new_btn)

with open('src/components/ProjectDetailView.tsx', 'w') as f:
    f.write(code)
print("done")
