# Gown Rental Tracker

React (Vite) frontend, Node/Express backend, PostgreSQL database. Runs locally.

## One-time setup
1. Install Node.js 20+ and PostgreSQL.
2. Create the database:  `createdb gown_rental`   (or use pgAdmin)
3. Backend:
   ```
   cd backend
   cp .env.example .env      # then edit DATABASE_URL to match your Postgres login
   npm install
   npm run db:setup          # creates the tables
   npm run db:seed           # optional sample gowns and customers
   ```
4. Frontend:
   ```
   cd frontend
   npm install
   ```

## Run it (two terminals)
```
cd backend  && npm run dev     # API on http://localhost:4000
cd frontend && npm run dev     # App on http://localhost:5173
```

## Where to change things
| I want to...                    | Edit                                             |
|---------------------------------|--------------------------------------------------|
| Add a column to a table         | `backend/migrations/001_init.sql` + its route file |
| Add an API endpoint             | a file in `backend/src/routes/`                  |
| Change a page                   | a file in `frontend/src/pages/`                  |
| Add a menu item / page          | `frontend/src/App.jsx`                           |
| Change colors and spacing       | top of `frontend/src/styles.css`                 |

Note: `001_init.sql` only creates missing tables. After changing a table you
already created, either use `ALTER TABLE` or drop the table and run `db:setup` again.
