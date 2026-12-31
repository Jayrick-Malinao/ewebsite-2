export function residentNameSearch(search: string): { sql: string; values: string[] } {
  const columns = ["first_name", "middle_name", "last_name", "suffix"];
  const matchColumns = columns.map((column) => `r.${column} LIKE ?`).join(" OR ");
  const pattern = `%${search}%`;
  const clauses = [matchColumns];
  const values = columns.map(() => pattern);
  const parts = search.split(/[\s,]+/u).filter(Boolean);
  if (parts.length > 1) {
    clauses.push(`(${parts.map(() => `(${matchColumns})`).join(" AND ")})`);
    for (const part of parts) {
      values.push(...columns.map(() => `%${part}%`));
    }
  }
  return { sql: `(${clauses.join(" OR ")})`, values };
}
