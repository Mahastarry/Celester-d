import re

with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

# Add onAcceptCollaboration prop
code = code.replace("onUpdateProfile?: (updatedFields: Partial<UserProfile>) => void;", "onUpdateProfile?: (updatedFields: Partial<UserProfile>) => void;\n  onAcceptCollaboration?: (id: string) => void;")
code = code.replace("onUpdateProfile,\n  activeSubTab = 'metrics',", "onUpdateProfile,\n  onAcceptCollaboration,\n  activeSubTab = 'metrics',")

# Replace checkout navigation with onAcceptCollaboration
old_checkout = """window.history.pushState({}, '', `/checkout/${app.id}`);
                                  onNavigate('checkout');
                                  const popEvent = new PopStateEvent('popstate');
                                  window.dispatchEvent(popEvent);"""
new_checkout = """if (onAcceptCollaboration) onAcceptCollaboration(app.id);"""

code = code.replace(old_checkout, new_checkout)

old_btn = """<CreditCard className="w-3.5 h-3.5" />
                                <span>Complete Payment</span>"""
new_btn = """<CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Accept Offer</span>"""

code = code.replace(old_btn, new_btn)

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)
print("done")
