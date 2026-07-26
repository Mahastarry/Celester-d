import re

with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

# Replace the specific block
old_block = """                  ))}
                </div>
              </div>
            </div>
            {/* Modal Actions */}"""

new_block = """                  ))}
                </div>
              </div>
            {/* Modal Actions */}"""

code = code.replace(old_block, new_block)

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)

print("done")
