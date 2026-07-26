with open('src/components/DashboardView.tsx', 'r') as f:
    lines = f.readlines()

new_lines = []
skip = False
for i, line in enumerate(lines):
    if '                    <input type="file" accept="image/*" className="hidden" />' in line:
        new_lines.append(line)
        # Close the remaining divs for the Profile Tab
        new_lines.append('                  </label>\n')
        new_lines.append('                </div>\n')
        new_lines.append('              </div>\n')
        new_lines.append('            </div>\n')
        new_lines.append('          </div>\n')
        new_lines.append('        )} \n') # End of activeSubTab === 'profile'
        
        # Start the editingProject modal map!
        new_lines.append('        {editingProject && (\n')
        new_lines.append('          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">\n')
        new_lines.append('            <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">\n')
        new_lines.append('              <div className="p-6">\n')
        new_lines.append('                <div className="flex flex-col gap-4 max-h-72 overflow-y-auto pr-1">\n')
        new_lines.append('                  {editingProject.slotsDetails?.map((slot, idx) => (\n')
        new_lines.append('                    <div key={slot.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col gap-3 font-sans">\n')
        new_lines.append('                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">\n')
        
        skip = True
        continue
    
    if skip:
        if '<label className="text-[9px] font-bold text-slate-400 uppercase font-mono">Slot Status</label>' in line:
            skip = False
            new_lines.append('                        <div className="flex flex-col gap-1">\n')
            new_lines.append(line)
        continue
        
    new_lines.append(line)

with open('src/components/DashboardView.tsx', 'w') as f:
    f.writelines(new_lines)
print("done")
