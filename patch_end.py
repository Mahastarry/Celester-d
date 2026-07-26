import re

with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

old_end = """            </div>
          </div>
        </div>
      )}
      {/* ==================== 5. BANK WITHDRAWAL OVERLAY ==================== */}"""

new_end = """            </div>
          </div>
      )}
      {/* ==================== 5. BANK WITHDRAWAL OVERLAY ==================== */}"""

code = code.replace(old_end, new_end)

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)

print("done")
