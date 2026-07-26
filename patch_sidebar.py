import re

with open('src/components/PublishProjectForm.tsx', 'r') as f:
    code = f.read()

# Fix the right sidebar issue by replacing everything from "Right Sidebar:" to "</form>"
old_sidebar_pattern = r'\{\/\* Right Sidebar:.*?<\/form>'

new_sidebar = """{/* Right Sidebar: Rules */}
          <div className="flex flex-col gap-6">
            <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 text-white flex flex-col justify-between shadow-xl min-h-[300px]">
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                  <Percent className="w-5 h-5 text-purple-400" />
                  <div>
                    <h3 className="font-display font-bold text-xs">Collaboration Terms</h3>
                    <p className="text-[9px] text-slate-400 font-mono">NEGOTIABLE SETTINGS</p>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex flex-col gap-3">
                <p className="text-[10px] text-slate-400 leading-normal bg-white/5 p-3 rounded-lg border border-white/10">
                  Project Owners dictate how collaborators are compensated. Celesté is a collaboration platform and does not facilitate or guarantee payments between users.
                </p>
                <button
                  type="submit"
                  className="w-full text-center py-3 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold font-mono rounded-xl shadow-md shadow-purple-500/10 transition-colors cursor-pointer"
                >
                  Confirm & Submit Proposal
                </button>
              </div>
            </div>
            
            {/* Legal / Compliance Reminder */}
            <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4 flex gap-3 items-start">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-amber-800 uppercase tracking-wider font-mono">Authorship compliance</span>
                <p className="text-[11px] text-amber-700 mt-1 leading-relaxed">
                  Principal Investigators MUST adhere to target publisher guidelines. Authorship is based strictly on academic and coding contributions.
                </p>
              </div>
            </div>
          </div>
        </form>"""
        
code = re.sub(old_sidebar_pattern, new_sidebar, code, flags=re.DOTALL)

with open('src/components/PublishProjectForm.tsx', 'w') as f:
    f.write(code)
print("done")
