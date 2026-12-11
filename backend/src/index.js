// Entry point: creates the Express app and connects the route files.
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import gownRoutes from './routes/gowns.js'
import customerRoutes from './routes/customers.js'
import rentalRoutes from './routes/rentals.js'
import dashboardRoutes from './routes/dashboard.js'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/gowns', gownRoutes)
app.use('/api/customers', customerRoutes)
app.use('/api/rentals', rentalRoutes)
app.use('/api/dashboard', dashboardRoutes)

// Any error thrown in a route ends up here.
app.use((err, req, res, next) => {
  console.error(err)

  // 23P01 = Postgres "exclusion violation": the gown is already booked for those dates.
  if (err.code === '23P01') {
    return res.status(409).json({ error: 'This gown is already booked for those dates.' })
  }
  // 23505 = unique violation (for example a duplicate gown code).
  if (err.code === '23505') {
    return res.status(409).json({ error: 'That value already exists (duplicate code?).' })
  }
  res.status(500).json({ error: 'Something went wrong on the server.' })
})

const port = process.env.PORT || 4000
app.listen(port, () => console.log(`API running at http://localhost:${port}`))
