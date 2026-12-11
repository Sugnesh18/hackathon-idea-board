// SQLite `contains` is already case-insensitive for ASCII and REJECTS `mode`.
// PostgreSQL needs `mode: 'insensitive'`. Spread this into every `contains` filter.
export const insensitive: { mode?: 'insensitive' } =
  process.env.DATABASE_URL?.startsWith('postgres') ? { mode: 'insensitive' } : {};
