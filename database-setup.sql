-- Database setup script for Seabiscuit Web
-- Run this script in your Supabase SQL editor

-- Create tables if they don't exist
CREATE TABLE IF NOT EXISTS horses (
  id SERIAL PRIMARY KEY,
  number INTEGER UNIQUE NOT NULL,
  name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS auctions (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bids (
  id SERIAL PRIMARY KEY,
  auction_id INTEGER REFERENCES auctions(id),
  horse_number INTEGER NOT NULL,
  player_1_name TEXT,
  amount_1 DECIMAL(10,2),
  player_2_name TEXT,
  amount_2 DECIMAL(10,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL
);

-- Add deleted_at column to existing bids table if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'bids' AND column_name = 'deleted_at'
  ) THEN
    ALTER TABLE bids ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;
  END IF;
END $$;

-- Insert sample data
INSERT INTO horses (number, name) VALUES 
  (1, 'Rayo Veloz'),
  (2, 'Flecha Dorada'),
  (3, 'Corredor Nocturno'),
  (4, 'Cazador de Tormentas'),
  (5, 'Relámpago'),
  (6, 'Viento Plateado'),
  (7, 'Espíritu de Fuego'),
  (8, 'Brisa Marina')
ON CONFLICT (number) DO NOTHING;

INSERT INTO auctions (name, is_active) VALUES 
  ('Campeonato Primavera 2025', true),
  ('Clásico Invierno 2024', false),
  ('Derby Verano 2025', true)
ON CONFLICT DO NOTHING;

-- Insert sample bids
INSERT INTO bids (auction_id, horse_number, player_1_name, amount_1, player_2_name, amount_2) VALUES 
  (1, 1, 'Juan Pérez', 5000.00, 'María González', 5500.00),
  (1, 2, 'Roberto Martínez', 4500.00, NULL, NULL),
  (1, 3, 'Ana López', 6000.00, 'Carlos Rodríguez', 6200.00),
  (3, 4, 'Sofía Hernández', 3500.00, NULL, NULL),
  (3, 5, 'Miguel Sánchez', 4000.00, 'Laura García', 4100.00)
ON CONFLICT DO NOTHING;
