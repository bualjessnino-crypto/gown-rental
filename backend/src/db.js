// One shared connection pool for the whole backend.
import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

// By default pg turns DATE columns into JavaScript Date objects, which causes
// timezone surprises. This makes dates stay as plain 'YYYY-MM-DD' strings.
pg.types.setTypeParser(1082, (value) => value)

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
})

// Small helper: run a query and return only the rows.
export async function query(sql, params = []) {
  const result = await pool.query(sql, params)
  return result.rows
}
