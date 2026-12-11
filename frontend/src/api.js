// All calls to the backend live here, so pages stay short.

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await response.json()
  // The backend sends { error: '...' } when something is wrong.
  if (!response.ok) throw new Error(data.error || 'Request failed')
  return data
}

const send = (method, url, body) => request(url, { method, body: JSON.stringify(body) })

export const api = {
  // Dashboard
  getDashboard: () => request('/api/dashboard'),

  // Gowns
  getGowns: () => request('/api/gowns'),
  getAvailableGowns: (from, to) => request(`/api/gowns/available?from=${from}&to=${to}`),
  addGown: (gown) => send('POST', '/api/gowns', gown),
  updateGown: (id, gown) => send('PUT', `/api/gowns/${id}`, gown),

  // Customers
  getCustomers: () => request('/api/customers'),
  addCustomer: (customer) => send('POST', '/api/customers', customer),
  updateCustomer: (id, customer) => send('PUT', `/api/customers/${id}`, customer),

  // Rentals
  getRentals: (status) => request(`/api/rentals${status ? `?status=${status}` : ''}`),
  addRental: (rental) => send('POST', '/api/rentals', rental),
  setRentalStatus: (id, status) => send('PATCH', `/api/rentals/${id}/status`, { status }),
}
