// Runs one SQL file from /migrations. Used by `npm run db:setup` and `npm run db:seed`.
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { pool } from './db.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const fileName = process.argv[2]
const sql = fs.readFileSync(path.join(here, '..', 'migrations', fileName), 'utf8')

try {
  await pool.query(sql)
  console.log(`Done: ${fileName}`)
} catch (err) {
  console.error(`Failed: ${fileName}\n${err.message}`)
  process.exitCode = 1
} finally {
  await pool.end()
}
