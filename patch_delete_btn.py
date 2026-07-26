import re

with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

old_btn = """                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={() => handleOpenEditPanel(proj)}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold font-mono rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm"
                        >
                          <Edit className="w-3.5 h-3.5" /> Edit Study & Slots
                        </button>
                      </div>"""

new_btn = """                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={() => handleOpenEditPanel(proj)}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold font-mono rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm"
                        >
                          <Edit className="w-3.5 h-3.5" /> Edit Study & Slots
                        </button>
                        {onDeleteProject && (
                          <button
                            onClick={() => {
                              setConfirmAction({
                                message: `Are you sure you want to delete the study "${proj.title}"?`,
                                onConfirm: () => {
                                  onDeleteProject(proj.id);
                                }
                              });
                            }}
                            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold font-mono rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        )}
                      </div>"""

if old_btn in code:
    code = code.replace(old_btn, new_btn)
    print("Replaced successfully")
else:
    print("Not found")

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)
