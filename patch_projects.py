with open('src/App.tsx', 'r') as f:
    code = f.read()

bad_projects = """  const projects = useMemo(() => {
    return rawProjects;
  }, [rawProjects]);"""

good_projects = """  const projects = useMemo(() => {
    return rawProjects.filter(p => p.status !== 'DELETED');
  }, [rawProjects]);"""

code = code.replace(bad_projects, good_projects)
with open('src/App.tsx', 'w') as f:
    f.write(code)
print("done")
