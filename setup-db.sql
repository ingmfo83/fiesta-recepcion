-- Crear base de datos (ejecutar como superusuario)
-- CREATE DATABASE party_checkin;

-- Conectarse a la base y ejecutar el resto

-- Tablas principales (ajusta según tu schema real)
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  date TIMESTAMP,
  location TEXT,
  is_active BOOLEAN DEFAULT true,
  image_url TEXT,
  primary_color TEXT DEFAULT '#4f46e5',
  salon_width INTEGER DEFAULT 1200,
  salon_height INTEGER DEFAULT 800,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id),
  name TEXT NOT NULL,
  section TEXT,
  capacity INTEGER NOT NULL,
  shape TEXT DEFAULT 'round',
  position_x INTEGER DEFAULT 100,
  position_y INTEGER DEFAULT 100,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id),
  token TEXT NOT NULL UNIQUE,
  group_name TEXT NOT NULL,
  party_size INTEGER NOT NULL,
  individual_names JSONB,
  table_id UUID REFERENCES tables(id),
  section TEXT,
  status TEXT DEFAULT 'pending',
  notes TEXT,
  checked_in_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'reception',
  name TEXT,
  event_id UUID REFERENCES events(id),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Usuario administrador inicial
INSERT INTO users (username, password_hash, role, name)
VALUES ('admin', 'admin123', 'admin', 'Administrador')
ON CONFLICT (username) DO NOTHING;