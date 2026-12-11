import { Router } from 'express'
import { query } from '../db.js'

const router = Router()

// Short version of the rental list, just what the dashboard needs.
const SELECT_SQL = `
  SELECT r.id, r.pickup_date, r.return_date,
         g.code AS gown_code, g.name AS gown_name,
         c.full_name AS customer_name, c.phone AS customer_phone
  FROM rentals r
  JOIN gowns g     ON g.id = r.gown_id
  JOIN customers c ON c.id = r.customer_id
`

// GET /api/dashboard
router.get('/', async (req, res) => {
  const pickupsToday = await query(
    `${SELECT_SQL} WHERE r.status = 'reserved' AND r.pickup_date = CURRENT_DATE ORDER BY g.code`
  )
  const returnsToday = await query(
    `${SELECT_SQL} WHERE r.status = 'picked_up' AND r.return_date = CURRENT_DATE ORDER BY g.code`
  )
  const overdue = await query(
    `${SELECT_SQL} WHERE r.status = 'picked_up' AND r.return_date < CURRENT_DATE ORDER BY r.return_date`
  )
  res.json({ pickupsToday, returnsToday, overdue })
})

export default router
