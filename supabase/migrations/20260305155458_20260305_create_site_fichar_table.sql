/*
  # Create Site Fichar (Attendance Register) Table

  1. New Tables
    - `site_fichar`
      - `id` (uuid, primary key)
      - `site_id` (uuid, foreign key to sites)
      - `fichar_date` (date, the attendance date)
      - `worker_name` (text, name of worker)
      - `status` (text, present/absent/half_day)
      - `notes` (text, additional remarks)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `site_fichar` table
    - Add policy for anyone to read fichar records
    - Add policy for anyone to insert fichar records
    - Add policy for anyone to update fichar records
    - Add policy for anyone to delete fichar records
*/

CREATE TABLE IF NOT EXISTS site_fichar (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  fichar_date date NOT NULL DEFAULT CURRENT_DATE,
  worker_name text NOT NULL,
  status text NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'absent', 'half_day')),
  notes text DEFAULT ''::text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE site_fichar ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read site fichar"
  ON site_fichar FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert site fichar"
  ON site_fichar FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update site fichar"
  ON site_fichar FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete site fichar"
  ON site_fichar FOR DELETE
  USING (true);