import { Router } from 'express'
import { query } from '../db.js'
// A phone number is valid if it is empty or exactly 11 digits.
function isValidPhone(phone) {
  return !phone || /^\d{11}$/.test(phone)
}
const router = Router()

// GET /api/customers  -> all customers
router.get('/', async (req, res) => {
  const customers = await query('SELECT * FROM customers ORDER BY full_name')
  res.json(customers)
})

// POST /api/customers  -> add a customer
router.post('/', async (req, res) => {
  const { full_name, phone, email, notes } = req.body
  if (!full_name) {
    return res.status(400).json({ error: 'Customer name is required.' })
  }
    if (!isValidPhone(phone)) {
    return res.status(400).json({ error: 'Phone number must be exactly 11 digits.' })
  }
  const rows = await query(
    `INSERT INTO customers (full_name, phone, email, notes)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [full_name, phone, email, notes]
  )
  res.status(201).json(rows[0])
})

// PUT /api/customers/:id  -> edit a customer
router.put('/:id', async (req, res) => {
  const { full_name, phone, email, notes } = req.body
  const rows = await query(
    `UPDATE customers
     SET full_name = $1, phone = $2, email = $3, notes = $4
     WHERE id = $5
     RETURNING *`,
    [full_name, phone, email, notes, req.params.id]
  )
  if (rows.length === 0) return res.status(404).json({ error: 'Customer not found.' })
  res.json(rows[0])
})

export default router
