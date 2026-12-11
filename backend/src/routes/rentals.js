import { Router } from 'express'
import { query } from '../db.js'

const router = Router()

// The list query is reused, so it lives here. It joins gown and customer names
// and works out "is_overdue" (picked up, but the return date has passed).
const RENTAL_LIST_SQL = `
  SELECT r.*,
         g.code AS gown_code,
         g.name AS gown_name,
         c.full_name AS customer_name,
         (r.status = 'picked_up' AND r.return_date < CURRENT_DATE) AS is_overdue
  FROM rentals r
  JOIN gowns g     ON g.id = r.gown_id
  JOIN customers c ON c.id = r.customer_id
`

// GET /api/rentals?status=reserved|picked_up|returned|cancelled|overdue
router.get('/', async (req, res) => {
  const { status } = req.query
  let where = ''
  const params = []

  if (status === 'overdue') {
    where = `WHERE r.status = 'picked_up' AND r.return_date < CURRENT_DATE`
  } else if (status) {
    where = 'WHERE r.status = $1'
    params.push(status)
  }

  const rentals = await query(`${RENTAL_LIST_SQL} ${where} ORDER BY r.pickup_date DESC`, params)
  res.json(rentals)
})

// POST /api/rentals  -> create a booking
// If the dates clash with another booking, the database refuses it and
// index.js turns that into a friendly 409 message.
router.post('/', async (req, res) => {
  const { gown_id, customer_id, pickup_date, return_date, price, deposit, notes } = req.body
  if (!gown_id || !customer_id || !pickup_date || !return_date) {
    return res.status(400).json({ error: 'Gown, customer, pickup date and return date are required.' })
  }
  if (return_date < pickup_date) {
    return res.status(400).json({ error: 'Return date cannot be before pickup date.' })
  }
  const rows = await query(
    `INSERT INTO rentals (gown_id, customer_id, pickup_date, return_date, price, deposit, notes)
     VALUES ($1, $2, $3, $4, $5, COALESCE($6, 0), $7)
     RETURNING *`,
    [gown_id, customer_id, pickup_date, return_date, price, deposit, notes]
  )
  res.status(201).json(rows[0])
})

// PATCH /api/rentals/:id/status  body: { status: 'picked_up' | 'returned' | 'cancelled' }
router.patch('/:id/status', async (req, res) => {
  const { status } = req.body
  const allowed = ['reserved', 'picked_up', 'returned', 'cancelled']
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' })
  }
  // When a gown comes back, remember the actual return date.
  const rows = await query(
    `UPDATE rentals
     SET status = $1::text,
         returned_on = CASE WHEN $1::text = 'returned' THEN CURRENT_DATE ELSE returned_on END
     WHERE id = $2
     RETURNING *`,
    [status, req.params.id]
  )
  if (rows.length === 0) return res.status(404).json({ error: 'Rental not found.' })
  res.json(rows[0])
})

export default router
