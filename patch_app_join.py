import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Replace checkout navigation onJoin
old_join = """window.history.pushState({}, '', `/checkout/${newAppId}`);
    setCheckoutOfferId(newAppId);
    setActiveView('checkout');"""
    
new_join = """toast.success('Successfully applied! Waiting for PI approval.');
    setActiveView('dashboard');"""

code = code.replace(old_join, new_join)

# Remove the match logic for /checkout in useEffect
old_match = """const match = path.match(/^\/checkout\/([^/]+)/);
    if (match) {
      setCheckoutOfferId(match[1]);
      setActiveView('checkout');
    }"""
    
new_match = """"""

code = code.replace(old_match, new_match)

# Remove the activeView === 'checkout' render
code = re.sub(r'\{activeView === \'checkout\' && checkoutOfferId && \([\s\S]*?\)\}', '', code)

with open('src/App.tsx', 'w') as f:
    f.write(code)
print("done")
