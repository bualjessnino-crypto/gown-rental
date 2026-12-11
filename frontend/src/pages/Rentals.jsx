// All rentals, filterable by status, with buttons to move a rental to its next step.
import { useEffect, useState } from 'react'
import { api } from '../api.js'

// To add a filter option, add a line here (the value must match a backend status).
const FILTERS = [
  { value: '', label: 'All' },
  { value: 'reserved', label: 'Reserved' },
  { value: 'picked_up', label: 'Picked up' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'returned', label: 'Returned' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function Rentals() {
  const [rentals, setRentals] = useState([])
  const [filter, setFilter] = useState('')
  const [error, setError] = useState('')

  const loadRentals = () => api.getRentals(filter).then(setRentals).catch((err) => setError(err.message))
  useEffect(() => { loadRentals() }, [filter])

  const changeStatus = async (id, status) => {
    setError('')
    try {
      await api.setRentalStatus(id, status)
      loadRentals()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <h2>Rentals</h2>
      {error && <p className="message error">{error}</p>}

      <div className="panel">
        <label>
          Show
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {FILTERS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
        </label>

        {rentals.length === 0 ? (
          <p className="empty">No rentals found.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Gown</th><th>Customer</th><th>Pickup</th><th>Return</th><th>Price</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {rentals.map((rental) => (
                <tr key={rental.id}>
                  <td>{rental.gown_code} – {rental.gown_name}</td>
                  <td>{rental.customer_name}</td>
                  <td>{rental.pickup_date}</td>
                  <td>{rental.return_date}</td>
                  <td>{Number(rental.price).toLocaleString()}</td>
                  <td>
                    <span className={`badge ${rental.is_overdue ? 'overdue' : rental.status}`}>
                      {rental.is_overdue ? 'overdue' : rental.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="actions">
                    {rental.status === 'reserved' && (
                      <>
                        <button className="small" onClick={() => changeStatus(rental.id, 'picked_up')}>Mark picked up</button>
                        <button className="small danger" onClick={() => changeStatus(rental.id, 'cancelled')}>Cancel</button>
                      </>
                    )}
                    {rental.status === 'picked_up' && (
                      <button className="small" onClick={() => changeStatus(rental.id, 'returned')}>Mark returned</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
