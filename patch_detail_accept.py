import re

with open('src/components/ProjectDetailView.tsx', 'r') as f:
    code = f.read()

# Add prop
code = code.replace("applications?: ProjectApplication[];\n}", "applications?: ProjectApplication[];\n  onAcceptCollaboration?: (applicationId: string) => void;\n}")
code = code.replace("  applications = [],\n}: ProjectDetailViewProps) {", "  applications = [],\n  onAcceptCollaboration,\n}: ProjectDetailViewProps) {")

# Modify SELECTED status section
old_selected = """<h3 className="font-display font-bold text-lg text-slate-900 font-display">Complete Escrow Checkout 💳</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {myApp.paymentStatus === 'PLATFORM_FEE_PAID' || myApp.step1Status === 'Paid'
                    ? "Your initial payment is verified! Please complete the remaining balance payment directly to the PI to lock in your seat."
                    : "You have been selected for this position! Please proceed to checkout to pay the collaboration fee."}
                </p>
                <button
                  onClick={() => {
                    window.history.pushState({}, '', `/checkout/${myApp.id}`);
                    window.dispatchEvent(new PopStateEvent('popstate'));
                  }}
                  className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-mono font-bold text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                >
                  <CreditCard className="w-4 h-4" /> Go to Checkout / Pay Fees
                </button>"""

new_selected = """<h3 className="font-display font-bold text-lg text-slate-900 font-display">Collaboration Offer Received 🎉</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  You have been selected for this position! Please review any compensation terms directly with the PI and confirm your collaboration.
                </p>
                <button
                  onClick={() => {
                    if (onAcceptCollaboration) onAcceptCollaboration(myApp.id);
                  }}
                  className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-mono font-bold text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" /> Accept Offer
                </button>"""
                
code = code.replace(old_selected, new_selected)

with open('src/components/ProjectDetailView.tsx', 'w') as f:
    f.write(code)
print("done")
