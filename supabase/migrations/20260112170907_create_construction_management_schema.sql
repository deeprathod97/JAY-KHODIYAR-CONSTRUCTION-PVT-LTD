/*
  # JAY KHODIYAR CONSTRUCTION Management System Schema

  ## Overview
  Creates the complete database structure for managing construction sites, trucks, 
  bitumen bills, and payments for damar road construction projects.

  ## New Tables
  
  ### 1. `sites`
  Stores construction site information
  - `id` (uuid, primary key) - Unique site identifier
  - `site_name` (text) - Name of the construction site
  - `site_number` (text, unique) - Unique site code/number
  - `location` (text) - Physical location of the site
  - `incharge` (text) - Name of person in charge
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `trucks`
  Stores truck/vehicle information
  - `id` (uuid, primary key) - Unique truck identifier
  - `code` (text) - Truck code
  - `truck_number` (text, unique) - Vehicle registration number
  - `wheels` (integer) - Number of wheels
  - `created_at` (timestamptz) - Record creation timestamp

  ### 3. `bills`
  Stores damar road construction bills
  - `id` (uuid, primary key) - Unique bill identifier
  - `bill_number` (text, unique) - Bill number (JKCPL0000 format)
  - `site_id` (uuid, foreign key) - Reference to sites table
  - `truck_id` (uuid, foreign key) - Reference to trucks table
  - `operator_name` (text) - Name of the operator
  - `bitumen_category` (text) - Category of bitumen (VG, Penetration, etc.)
  - `bitumen_grade` (text) - Specific grade/type
  - `quantity_tons` (decimal) - Quantity in tons
  - `price_per_ton` (decimal) - Price per ton
  - `total_amount` (decimal) - Total bill amount
  - `total_batch` (text) - Batch information
  - `supplier` (text) - Supplier name
  - `bill_date` (date) - Date of bill
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 4. `payments`
  Tracks payments against bills
  - `id` (uuid, primary key) - Unique payment identifier
  - `bill_id` (uuid, foreign key) - Reference to bills table
  - `amount_paid` (decimal) - Amount paid
  - `payment_date` (date) - Date of payment
  - `payment_mode` (text) - Mode of payment (Cash, Cheque, Online, etc.)
  - `remarks` (text) - Additional notes
  - `created_at` (timestamptz) - Record creation timestamp

  ## Security
  - Enable RLS on all tables
  - Add policies for public access (can be restricted later based on auth requirements)
*/

-- Create sites table
CREATE TABLE IF NOT EXISTS sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_name text NOT NULL,
  site_number text UNIQUE NOT NULL,
  location text NOT NULL,
  incharge text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create trucks table
CREATE TABLE IF NOT EXISTS trucks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  truck_number text UNIQUE NOT NULL,
  wheels integer NOT NULL DEFAULT 6,
  created_at timestamptz DEFAULT now()
);

-- Create bills table
CREATE TABLE IF NOT EXISTS bills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_number text UNIQUE NOT NULL,
  site_id uuid REFERENCES sites(id) ON DELETE RESTRICT,
  truck_id uuid REFERENCES trucks(id) ON DELETE RESTRICT,
  operator_name text NOT NULL,
  bitumen_category text NOT NULL,
  bitumen_grade text NOT NULL,
  quantity_tons decimal(10,2) NOT NULL,
  price_per_ton decimal(10,2) NOT NULL,
  total_amount decimal(12,2) NOT NULL,
  total_batch text DEFAULT '',
  supplier text DEFAULT '',
  bill_date date DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id uuid REFERENCES bills(id) ON DELETE CASCADE,
  amount_paid decimal(12,2) NOT NULL,
  payment_date date DEFAULT CURRENT_DATE,
  payment_mode text DEFAULT 'Cash',
  remarks text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE trucks ENABLE ROW LEVEL SECURITY;
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (no authentication required)
CREATE POLICY "Allow public read access to sites"
  ON sites FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to sites"
  ON sites FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to sites"
  ON sites FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from sites"
  ON sites FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to trucks"
  ON trucks FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to trucks"
  ON trucks FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to trucks"
  ON trucks FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from trucks"
  ON trucks FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to bills"
  ON bills FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to bills"
  ON bills FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to bills"
  ON bills FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from bills"
  ON bills FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to payments"
  ON payments FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to payments"
  ON payments FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to payments"
  ON payments FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from payments"
  ON payments FOR DELETE
  TO public
  USING (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_bills_site_id ON bills(site_id);
CREATE INDEX IF NOT EXISTS idx_bills_truck_id ON bills(truck_id);
CREATE INDEX IF NOT EXISTS idx_bills_bill_number ON bills(bill_number);
CREATE INDEX IF NOT EXISTS idx_bills_bill_date ON bills(bill_date);
CREATE INDEX IF NOT EXISTS idx_payments_bill_id ON payments(bill_id);
CREATE INDEX IF NOT EXISTS idx_sites_site_number ON sites(site_number);
CREATE INDEX IF NOT EXISTS idx_trucks_truck_number ON trucks(truck_number);