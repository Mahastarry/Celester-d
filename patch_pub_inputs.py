import re

with open('src/components/PublishProjectForm.tsx', 'r') as f:
    code = f.read()

# I want to remove the specific input blocks.
# 1. Price input block
code = re.sub(r'<input\s*type="number"\s*min=\{minFee\}\s*max=\{100000\}\s*required\s*value=\{price\}\s*onChange=\{\(e\) => handlePriceChange\(Number\(e\.target\.value\)\)\}\s*className="px-3\.5 py-2\.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all duration-150"\s*/>', '', code)

# 2. Slot price input block
code = re.sub(r'<input\s*type="number"\s*min=\{minFee\}\s*max=\{100000\}\s*required\s*value=\{slot\.price\}\s*onChange=\{\(e\) => \{\s*const newSlots = \[\.\.\.slotsList\];\s*newSlots\[idx\]\.price = Number\(e\.target\.value\);\s*setSlotsList\(newSlots\);\s*\}\}\s*className="w-full px-3 py-1\.5 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-all"\s*/>', '', code)

# And wait, the old_field replacement actually DID work, but maybe there were multiple inputs?
# Let's check `platformFee` and `researcherEarnings`.
code = re.sub(r'<div className="flex flex-col gap-2\.5 py-2 font-mono text-xs">[\s\S]*?</div>', '', code)
code = re.sub(r'<div className="h-px bg-slate-800 my-1" />[\s\S]*?</div>', '', code)
code = re.sub(r'<div className="flex justify-between items-center text-slate-300">.*?<span>Base Project Price:</span>.*?<span className="text-white font-bold">₹\{price\.toLocaleString\(\'en-IN\'\)\}</span>.*?</div>', '', code, flags=re.DOTALL)
code = re.sub(r'<div className="flex justify-between items-center text-slate-400">.*?<span>Platform Service Fee \(30%\):</span>.*?<span className="text-amber-400">- ₹\{platformFee\.toLocaleString\(\'en-IN\'\)\}</span>.*?</div>', '', code, flags=re.DOTALL)
code = re.sub(r'<div className="flex justify-between items-center text-emerald-400 font-bold text-sm">.*?<span>Your Estimated Earnings:</span>.*?<span>₹\{researcherEarnings\.toLocaleString\(\'en-IN\'\)\}</span>.*?</div>', '', code, flags=re.DOTALL)


with open('src/components/PublishProjectForm.tsx', 'w') as f:
    f.write(code)
print("done")
