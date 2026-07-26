import re

with open('src/components/ExploreView.tsx', 'r') as f:
    code = f.read()

# Add state
code = code.replace("const [sortBy, setSortBy] = useState<string>('newest');", "const [sortBy, setSortBy] = useState<string>('newest');\n  const [compensationFilter, setCompensationFilter] = useState<string>('All');")

# Add filtering logic
filter_logic = """
    if (selectedContentType !== 'All' && proj.contentType !== selectedContentType) return false;
"""
new_filter_logic = """
    if (selectedContentType !== 'All' && proj.contentType !== selectedContentType) return false;
    if (compensationFilter !== 'All' && proj.compensationType !== compensationFilter && !(compensationFilter === 'Negotiable' && !proj.compensationType)) return false;
"""
code = code.replace(filter_logic, new_filter_logic)

# Add dropdown in UI
sort_dropdown = """<div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 rounded-lg whitespace-nowrap">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <span>Sort by:</span>"""
comp_dropdown = """<div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 rounded-lg whitespace-nowrap">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <span>Compensation:</span>
            <select
              value={compensationFilter}
              onChange={(e) => setCompensationFilter(e.target.value)}
              className="bg-transparent border-none text-slate-700 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="All">All Types</option>
              <option value="Volunteer">Volunteer</option>
              <option value="Paid">Paid</option>
              <option value="Revenue Share">Revenue Share</option>
              <option value="Equity">Equity</option>
              <option value="Academic Credit">Academic Credit</option>
              <option value="Negotiable">Negotiable</option>
            </select>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 rounded-lg whitespace-nowrap">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <span>Sort by:</span>"""
code = code.replace(sort_dropdown, comp_dropdown)

with open('src/components/ExploreView.tsx', 'w') as f:
    f.write(code)
print("done")
