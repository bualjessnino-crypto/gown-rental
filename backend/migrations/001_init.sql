-- Creates all tables. Safe to run more than once.

-- Needed so the database can block overlapping bookings (see rentals below).
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE IF NOT EXISTS customers (
  id         SERIAL PRIMARY KEY,
  full_name  TEXT NOT NULL,
  phone      TEXT,
  email      TEXT,
  notes      TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS gowns (
  id           SERIAL PRIMARY KEY,
  code         TEXT UNIQUE NOT NULL,           -- shop label, e.g. G-001
  name         TEXT NOT NULL,
  color        TEXT,
  size         TEXT,
  rental_price NUMERIC(10,2) NOT NULL,
  status       TEXT NOT NULL DEFAULT 'available'
               CHECK (status IN ('available', 'maintenance', 'retired')),
  notes        TEXT,
  created_at   TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS rentals (
  id          SERIAL PRIMARY KEY,
  gown_id     INT NOT NULL REFERENCES gowns(id),
  customer_id INT NOT NULL REFERENCES customers(id),
  pickup_date DATE NOT NULL,
  return_date DATE NOT NULL,
  returned_on DATE,                            -- filled in when the gown comes back
  price       NUMERIC(10,2) NOT NULL,
  deposit     NUMERIC(10,2) NOT NULL DEFAULT 0,
  status      TEXT NOT NULL DEFAULT 'reserved'
              CHECK (status IN ('reserved', 'picked_up', 'returned', 'cancelled')),
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT now(),

  CHECK (return_date >= pickup_date),

  -- The same gown cannot have two active rentals with overlapping dates.
  -- Returned and cancelled rentals are ignored.
  CONSTRAINT no_overlapping_rentals EXCLUDE USING gist (
    gown_id WITH =,
    daterange(pickup_date, return_date, '[]') WITH &&
  ) WHERE (status IN ('reserved', 'picked_up'))
);
