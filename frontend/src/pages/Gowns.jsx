// List of gowns, plus one form used for both adding and editing.
import { useEffect, useState } from 'react'
import { api } from '../api.js'

// What the form looks like when empty. Add new fields here and in the form below.
const EMPTY_FORM = { code: '', name: '', color: '', size: '', rental_price: '', status: 'available', notes: '' }

export default function Gowns() {
  const [gowns, setGowns] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null) // null = adding a new gown
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  const loadGowns = () => api.getGowns().then(setGowns).catch((err) => setError(err.message))
  useEffect(() => { loadGowns() }, [])

  // Updates one field of the form as the user types.
  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      if (editingId) await api.updateGown(editingId, form)
      else await api.addGown(form)
      setForm(EMPTY_FORM)
      setEditingId(null)
      loadGowns()
    } catch (err) {
      setError(err.message)
    }
  }

  const startEditing = (gown) => {
    setEditingId(gown.id)
    // The database may return null for blank fields; the inputs want text.
    setForm({ ...EMPTY_FORM, ...Object.fromEntries(Object.entries(gown).map(([k, v]) => [k, v ?? ''])) })
  }

  const cancelEditing = () => { setEditingId(null); setForm(EMPTY_FORM) }

  // Simple search across code, name, color and size.
  const visibleGowns = gowns.filter((gown) =>
    [gown.code, gown.name, gown.color, gown.size].join(' ').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <h2>Gowns</h2>
      {error && <p className="message error">{error}</p>}

      <form className="panel" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Edit gown' : 'Add a gown'}</h3>
        <div className="form-grid">
          <label>Code<input name="code" value={form.code} onChange={handleChange} required /></label>
          <label>Name<input name="name" value={form.name} onChange={handleChange} required /></label>
          <label>Color<input name="color" value={form.color} onChange={handleChange} /></label>
          <label>Size<input name="size" value={form.size} onChange={handleChange} /></label>
          <label>
            Rental price
            <input name="rental_price" type="number" min="0" step="0.01" value={form.rental_price} onChange={handleChange} required />
          </label>
          <label>
            Status
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="available">Available</option>
              <option value="maintenance">In maintenance</option>
              <option value="retired">Retired</option>
            </select>
          </label>
        </div>
        <div className="form-actions">
          <button className="primary" type="submit">{editingId ? 'Save changes' : 'Add gown'}</button>
          {editingId && <button className="secondary" type="button" onClick={cancelEditing}>Cancel</button>}
        </div>
      </form>

      <div className="panel">
        <label>
          Search
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Code, name, color or size" />
        </label>
        {visibleGowns.length === 0 ? (
          <p className="empty">No gowns found. Add one above.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Code</th><th>Name</th><th>Color</th><th>Size</th><th>Price</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {visibleGowns.map((gown) => (
                <tr key={gown.id}>
                  <td>{gown.code}</td>
                  <td>{gown.name}</td>
                  <td>{gown.color}</td>
                  <td>{gown.size}</td>
                  <td>{Number(gown.rental_price).toLocaleString()}</td>
                  <td><span className={`badge ${gown.status}`}>{gown.status}</span></td>
                  <td><button className="small" onClick={() => startEditing(gown)}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
