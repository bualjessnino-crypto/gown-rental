// Booking flow: 1) choose dates  2) see gowns free on those dates  3) pick gown + customer  4) save.
import { useEffect, useState } from 'react'
import { api } from '../api.js'

export default function NewRental({ goTo }) {
  const [dates, setDates] = useState({ pickup_date: '', return_date: '' })
  const [availableGowns, setAvailableGowns] = useState(null) // null = dates not searched yet
  const [customers, setCustomers] = useState([])
  const [booking, setBooking] = useState({ gown_id: '', customer_id: '', price: '', deposit: '0', notes: '' })
  const [error, setError] = useState('')

  useEffect(() => { api.getCustomers().then(setCustomers).catch((err) => setError(err.message)) }, [])

  // Step 2: look up the gowns that are free for the chosen dates.
  const findGowns = async (event) => {
    event.preventDefault()
    setError('')
    setBooking({ ...booking, gown_id: '', price: '' })
    try {
      setAvailableGowns(await api.getAvailableGowns(dates.pickup_date, dates.return_date))
    } catch (err) {
      setError(err.message)
    }
  }

  // Choosing a gown fills in its default price (which you can still change).
  const chooseGown = (gownId) => {
    const gown = availableGowns.find((g) => String(g.id) === gownId)
    setBooking({ ...booking, gown_id: gownId, price: gown ? gown.rental_price : '' })
  }

  // Step 4: save the rental.
  const saveRental = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await api.addRental({ ...booking, ...dates })
      goTo('rentals')
    } catch (err) {
      setError(err.message) // for example "This gown is already booked for those dates."
    }
  }

  const handleBookingChange = (event) => setBooking({ ...booking, [event.target.name]: event.target.value })

  return (
    <>
      <h2>New rental</h2>
      {error && <p className="message error">{error}</p>}

      <form className="panel" onSubmit={findGowns}>
        <h3>1. Choose the dates</h3>
        <div className="form-grid">
          <label>
            Pickup date
            <input type="date" value={dates.pickup_date} required
              onChange={(e) => setDates({ ...dates, pickup_date: e.target.value })} />
          </label>
          <label>
            Return date
            <input type="date" value={dates.return_date} min={dates.pickup_date} required
              onChange={(e) => setDates({ ...dates, return_date: e.target.value })} />
          </label>
        </div>
        <div className="form-actions">
          <button className="primary" type="submit">Find available gowns</button>
        </div>
      </form>

      {availableGowns && (
        <form className="panel" onSubmit={saveRental}>
          <h3>2. Pick the gown and customer</h3>
          {availableGowns.length === 0 ? (
            <p className="empty">No gowns are free on those dates. Try different dates.</p>
          ) : (
            <>
              <div className="form-grid">
                <label>
                  Gown
                  <select name="gown_id" value={booking.gown_id} onChange={(e) => chooseGown(e.target.value)} required>
                    <option value="">Select a gown</option>
                    {availableGowns.map((gown) => (
                      <option key={gown.id} value={gown.id}>
                        {gown.code} – {gown.name} ({gown.color}, {gown.size})
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Customer
                  <select name="customer_id" value={booking.customer_id} onChange={handleBookingChange} required>
                    <option value="">Select a customer</option>
                    {customers.map((customer) => (
                      <option key={customer.id} value={customer.id}>{customer.full_name}</option>
                    ))}
                  </select>
                </label>
                <label>Price<input name="price" type="number" min="0" step="0.01" value={booking.price} onChange={handleBookingChange} required /></label>
                <label>Deposit<input name="deposit" type="number" min="0" step="0.01" value={booking.deposit} onChange={handleBookingChange} /></label>
                <label>Notes<input name="notes" value={booking.notes} onChange={handleBookingChange} /></label>
              </div>
              <div className="form-actions">
                <button className="primary" type="submit">Save rental</button>
              </div>
            </>
          )}
        </form>
      )}
    </>
  )
}
