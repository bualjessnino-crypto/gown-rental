// List of customers, plus one form used for both adding and editing.
import { useEffect, useState } from 'react'
import { api } from '../api.js'

const EMPTY_FORM = { full_name: '', phone: '', email: '', notes: '' }

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null) // null = adding a new customer
  const [error, setError] = useState('')

  const loadCustomers = () => api.getCustomers().then(setCustomers).catch((err) => setError(err.message))
  useEffect(() => { loadCustomers() }, [])

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value })
  // Phone: keep digits only, so letters, spaces and dashes are removed as you type.
const handlePhoneChange = (event) => {
  const digitsOnly = event.target.value.replace(/\D/g, '')
  setForm({ ...form, phone: digitsOnly })
}

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      if (editingId) await api.updateCustomer(editingId, form)
      else await api.addCustomer(form)
      setForm(EMPTY_FORM)
      setEditingId(null)
      loadCustomers()
    } catch (err) {
      setError(err.message)
    }
  }

  const startEditing = (customer) => {
    setEditingId(customer.id)
    setForm({
      full_name: customer.full_name,
      phone: customer.phone ?? '',
      email: customer.email ?? '',
      notes: customer.notes ?? '',
    })
  }

  const cancelEditing = () => { setEditingId(null); setForm(EMPTY_FORM) }

  return (
    <>
      <h2>Customers</h2>
      {error && <p className="message error">{error}</p>}

      <form className="panel" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Edit customer' : 'Add a customer'}</h3>
        <div className="form-grid">
          <label>Full name<input name="full_name" value={form.full_name} onChange={handleChange} required /></label>
          <label>
  Phone 
  <input
    name="phone"
    value={form.phone}
    onChange={handlePhoneChange}
    inputMode="numeric"
    maxLength={11}
    pattern="\d{11}"
    title="Enter exactly 11 digits, for example 09171234567"
    placeholder="09171234567"
  />
</label>
          <label>Email<input name="email" type="email" value={form.email} onChange={handleChange} /></label>
          <label>Notes<input name="notes" value={form.notes} onChange={handleChange} /></label>
        </div>
        <div className="form-actions">
          <button className="primary" type="submit">{editingId ? 'Save changes' : 'Add customer'}</button>
          {editingId && <button className="secondary" type="button" onClick={cancelEditing}>Cancel</button>}
        </div>
      </form>

      <div className="panel">
        {customers.length === 0 ? (
          <p className="empty">No customers yet. Add one above.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Name</th><th>Phone</th><th>Email</th><th>Notes</th><th></th></tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.full_name}</td>
                  <td>{customer.phone}</td>
                  <td>{customer.email}</td>
                  <td>{customer.notes}</td>
                  <td><button className="small" onClick={() => startEditing(customer)}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
