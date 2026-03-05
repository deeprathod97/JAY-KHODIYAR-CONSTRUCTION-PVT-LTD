/*
  # Create Fuel Management Schema

  1. New Tables
    - `petrol_pumps`
      - `id` (uuid, primary key)
      - `pump_name` (text, unique)
      - `location` (text)
      - `created_at` (timestamptz)
    
    - `fuel_slips`
      - `id` (uuid, primary key)
      - `slip_number` (text, unique)
      - `petrol_pump_id` (uuid, foreign key)
      - `fuel_type` (text: 'petrol' or 'diesel')
      - `total_liters` (numeric)
      - `price_per_liter` (numeric)
      - `total_amount` (numeric)
      - `fuel_lane_name` (text)
      - `notes` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Add policies for public access
*/

CREATE TABLE IF NOT EXISTS petrol_pumps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pump_name text UNIQUE NOT NULL,
  location text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS fuel_slips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slip_number text UNIQUE NOT NULL,
  petrol_pump_id uuid REFERENCES petrol_pumps(id),
  fuel_type text NOT NULL CHECK (fuel_type IN ('petrol', 'diesel')),
  total_liters numeric NOT NULL,
  price_per_liter numeric NOT NULL,
  total_amount numeric NOT NULL,
  fuel_lane_name text NOT NULL,
  notes text DEFAULT ''::text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE petrol_pumps ENABLE ROW LEVEL SECURITY;
ALTER TABLE fuel_slips ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users"
  ON petrol_pumps FOR SELECT
  USING (true);

CREATE POLICY "Enable insert access for all users"
  ON petrol_pumps FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Enable update access for all users"
  ON petrol_pumps FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Enable delete access for all users"
  ON petrol_pumps FOR DELETE
  USING (true);

CREATE POLICY "Enable read access for all users"
  ON fuel_slips FOR SELECT
  USING (true);

CREATE POLICY "Enable insert access for all users"
  ON fuel_slips FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Enable update access for all users"
  ON fuel_slips FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Enable delete access for all users"
  ON fuel_slips FOR DELETE
  USING (true);