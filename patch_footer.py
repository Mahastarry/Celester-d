import re
with open('src/App.tsx', 'r') as f:
    code = f.read()

footer_link = """<button onClick={() => { setActiveView('pricing'); setDetailProject(null); }} className="hover:text-purple-600 transition-colors cursor-pointer">
                Pricing
              </button>
              <button onClick={() => setActiveLegalPage('policies')} className="hover:text-purple-600 transition-colors cursor-pointer">"""
code = code.replace("<button onClick={() => setActiveLegalPage('policies')} className=\"hover:text-purple-600 transition-colors cursor-pointer\">", footer_link)
with open('src/App.tsx', 'w') as f:
    f.write(code)
print("done")
