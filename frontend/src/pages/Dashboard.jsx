// Shows what needs attention today: pickups, returns and overdue gowns.
import { useEffect, useState } from 'react'
import { api } from '../api.js'

// One box on the dashboard. "emptyText" shows when the list has no items.
function DashboardList({ title, items, emptyText, showDueDate }) {
  return (
    <section className="panel">
      <h3>{title} ({items.length})</h3>
      {items.length === 0 ? (
        <p className="empty">{emptyText}</p>
      ) : (
        <ul className="dashboard-list">
          {items.map((item) => (
            <li key={item.id}>
              {item.gown_code} – {item.gown_name}
              <small>
                {item.customer_name}
                {item.customer_phone ? ` · ${item.customer_phone}` : ''}
                {showDueDate ? ` · was due ${item.return_date}` : ''}
              </small>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getDashboard().then(setData).catch((err) => setError(err.message))
  }, [])

  if (error) return <p className="message error">{error}</p>
  if (!data) return <p>Loading…</p>

  return (
    <>
      <h2>Today</h2>
      <div className="dashboard-grid">
        <DashboardList title="Pickups today" items={data.pickupsToday} emptyText="No pickups today." />
        <DashboardList title="Returns today" items={data.returnsToday} emptyText="No returns today." />
        <DashboardList title="Overdue" items={data.overdue} emptyText="Nothing overdue." showDueDate />
      </div>
    </>
  )
}
