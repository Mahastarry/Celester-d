import re

with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

membership_ui = """
              </div>

              {/* Membership & Subscription Section */}
              <div className="flex-1 w-full space-y-5 bg-white p-6 rounded-2xl border border-purple-100 shadow-sm mb-6">
                <div className="flex justify-between items-center border-b border-purple-50 pb-3">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                    <Crown className="w-4 h-4 text-purple-500" />
                    Membership & Subscription
                  </h3>
                  <button onClick={() => onNavigate && onNavigate('pricing')} className="text-xs font-bold text-purple-600 hover:text-purple-700">
                    View Plans
                  </button>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Current Plan</p>
                    <p className="text-sm font-bold text-slate-900">{user.subscriptionTier || user.membershipType || 'Explorer'}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Status</p>
                    <p className={`text-sm font-bold ${user.subscriptionStatus === 'ACTIVE' ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {user.subscriptionStatus || 'N/A'}
                    </p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Start Date</p>
                    <p className="text-sm font-bold text-slate-900">
                      {user.subscriptionStartDate ? new Date(user.subscriptionStartDate).toLocaleDateString() : '-'}
                    </p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Expiry Date</p>
                    <p className="text-sm font-bold text-slate-900">
                      {user.subscriptionEnd ? new Date(user.subscriptionEnd).toLocaleDateString() : '-'}
                    </p>
                  </div>
                </div>
                
                {user.paymentId && (
                  <div className="mt-4 flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                    <div className="flex flex-col gap-1">
                      <span className="text-slate-500 font-mono">Last Payment ID</span>
                      <span className="font-medium text-slate-900">{user.paymentId}</span>
                    </div>
                    {user.orderId && (
                      <div className="flex flex-col gap-1 text-right">
                        <span className="text-slate-500 font-mono">Order ID</span>
                        <span className="font-medium text-slate-900">{user.orderId}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Editable Details Section */}
"""

code = code.replace("              </div>\n\n              {/* Editable Details Section */}", membership_ui)

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)
print("done")
