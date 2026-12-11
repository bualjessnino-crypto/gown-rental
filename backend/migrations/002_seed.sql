-- Optional sample data so the app is not empty on first run.
INSERT INTO gowns (code, name, color, size, rental_price) VALUES
  ('G-001', 'Classic A-line',   'Ivory',    'M', 2500),
  ('G-002', 'Velvet Evening',   'Burgundy', 'S', 1800),
  ('G-003', 'Beaded Ballgown',  'Navy',     'L', 3200)
ON CONFLICT (code) DO NOTHING;

INSERT INTO customers (full_name, phone) VALUES
  ('Maria Santos', '0917 000 0001'),
  ('Ana Reyes',    '0917 000 0002');
