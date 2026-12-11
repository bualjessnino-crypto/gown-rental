// The app shell: a top menu and the page that is currently selected.
// To add a page: create it in /pages, import it, and add it to PAGES below.
import { useState } from 'react'
import Dashboard from './pages/Dashboard.jsx'
import Gowns from './pages/Gowns.jsx'
import Customers from './pages/Customers.jsx'
import NewRental from './pages/NewRental.jsx'
import Rentals from './pages/Rentals.jsx'

const PAGES = [
  { id: 'dashboard', label: 'Dashboard', component: Dashboard },
  { id: 'new-rental', label: 'New rental', component: NewRental },
  { id: 'rentals', label: 'Rentals', component: Rentals },
  { id: 'gowns', label: 'Gowns', component: Gowns },
  { id: 'customers', label: 'Customers', component: Customers },
]

export default function App() {
  const [currentId, setCurrentId] = useState('dashboard')
  const CurrentPage = PAGES.find((page) => page.id === currentId).component

  return (
    <>
      <header className="topbar">
        <h1>Gown Rentals</h1>
        <nav>
          {PAGES.map((page) => (
            <button
              key={page.id}
              className={page.id === currentId ? 'nav-button active' : 'nav-button'}
              onClick={() => setCurrentId(page.id)}
            >
              {page.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="content">
        {/* key makes the page reload its data each time you switch to it */}
        <CurrentPage key={currentId} goTo={setCurrentId} />
      </main>
    </>
  )
}
