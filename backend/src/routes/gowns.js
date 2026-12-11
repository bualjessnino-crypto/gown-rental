import { Router } from 'express'
import { query } from '../db.js'

const router = Router()

// GET /api/gowns  -> all gowns
router.get('/', async (req, res) => {
  const gowns = await query('SELECT * FROM gowns ORDER BY code')
  res.json(gowns)
})

// GET /api/gowns/available?from=2026-12-20&to=2026-12-22
// Gowns that are in service and have no active rental overlapping those dates.
// (This must stay above '/:id' or "available" would be read as an id.)
router.get('/available', async (req, res) => {
  const { from, to } = req.query
  if (!from || !to) {
    return res.status(400).json({ error: 'Please provide from and to dates.' })
  }
  const gowns = await query(
    `SELECT * FROM gowns g
     WHERE g.status = 'available'
       AND NOT EXISTS (
         SELECT 1 FROM rentals r
         WHERE r.gown_id = g.id
           AND r.status IN ('reserved', 'picked_up')
           AND daterange(r.pickup_date, r.return_date, '[]')
               && daterange($1::date, $2::date, '[]')
       )
     ORDER BY g.code`,
    [from, to]
  )
  res.json(gowns)
})

// POST /api/gowns  -> add a gown
router.post('/', async (req, res) => {
  const { code, name, color, size, rental_price, status, notes } = req.body
  if (!code || !name || rental_price === undefined || rental_price === '') {
    return res.status(400).json({ error: 'Code, name and rental price are required.' })
  }
  const rows = await query(
    `INSERT INTO gowns (code, name, color, size, rental_price, status, notes)
     VALUES ($1, $2, $3, $4, $5, COALESCE($6, 'available'), $7)
     RETURNING *`,
    [code, name, color, size, rental_price, status, notes]
  )
  res.status(201).json(rows[0])
})

// PUT /api/gowns/:id  -> edit a gown
router.put('/:id', async (req, res) => {
  const { code, name, color, size, rental_price, status, notes } = req.body
  const rows = await query(
    `UPDATE gowns
     SET code = $1, name = $2, color = $3, size = $4,
         rental_price = $5, status = $6, notes = $7
     WHERE id = $8
     RETURNING *`,
    [code, name, color, size, rental_price, status, notes, req.params.id]
  )
  if (rows.length === 0) return res.status(404).json({ error: 'Gown not found.' })
  res.json(rows[0])
})

export default router
