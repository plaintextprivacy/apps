/** splits one CSV line, handling "quoted, fields" and "escaped "" quotes" */
export const parseCsvLine = (line: string): string[] => {
  const fields: string[] = []
  let field = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        field += '"'
        i++
      } else if (ch === '"') {
        quoted = false
      } else {
        field += ch
      }
    } else if (ch === '"' && field === '') {
      quoted = true
    } else if (ch === ',') {
      fields.push(field)
      field = ''
    } else {
      field += ch
    }
  }
  fields.push(field)
  return fields
}

/** "Package Name" / "PackageName" / "package_name" → "packagename" */
export const normalizeHeader = (name: string): string =>
  name.toLowerCase().replace(/[^a-z0-9]/g, '')
