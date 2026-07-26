import re

with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

# Replace the input
old_input = """<div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase font-mono">Baseline Study Price (INR)</label>
                    <input
                      type="number"
                      value={editPrice}
                      onChange={(e) => setEditPrice(parseInt(e.target.value) || 0)}
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-semibold text-slate-800 outline-none"
                    />
                  </div>"""
new_input = """<div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase font-mono">Compensation Type</label>
                    <select
                      value={editCompensationType}
                      onChange={(e) => setEditCompensationType(e.target.value)}
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-sans font-semibold text-slate-800 outline-none"
                    >
                      <option value="Volunteer">Volunteer</option>
                      <option value="Paid">Paid</option>
                      <option value="Revenue Share">Revenue Share</option>
                      <option value="Equity">Equity</option>
                      <option value="Academic Credit">Academic Credit</option>
                      <option value="Negotiable">Negotiable</option>
                    </select>
                  </div>"""

code = code.replace(old_input, new_input)
# There is also setEditPrice still in the file? Let's check.
code = code.replace("setEditPrice(", "setEditCompensationType(")

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)
print("done")
