/*
  # Aggregate Purchase Management Tables

  ## Overview
  Adds tables for managing aggregate purchases including customers, suppliers, 
  and detailed aggregate purchase bills with weight calculations.

  ## New Tables

  ### 1. `customers`
  Stores customer/aggregate buyer information
  - `id` (uuid, primary key)
  - `customer_name` (text) - Name of the customer
  - `mobile_number` (text) - Contact number
  - `address` (text) - Customer address
  - `created_at` (timestamptz)

  ### 2. `aggregate_purchases`
  Stores aggregate purchase bill information
  - `id` (uuid, primary key)
  - `bill_number` (text, unique) - Starting from JKCPL0000
  - `customer_id` (uuid, foreign key)
  - `truck_number` (text)
  - `royalty_number` (text)
  - `royalty_ton` (decimal)
  - `material_name` (text) - Name of aggregate material
  - `price_per_ton` (decimal)
  - `gross_weight_kg` (decimal)
  - `tare_weight_kg` (decimal)
  - `net_weight_ton` (decimal) - Auto-calculated
  - `total_amount` (decimal)
  - `bill_date` (date)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. `aggregate_payments`
  Tracks payments for aggregate purchase bills
  - `id` (uuid, primary key)
  - `bill_id` (uuid, foreign key)
  - `amount_paid` (decimal)
  - `payment_date` (date)
  - `payment_mode` (text)
  - `remarks` (text)
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Add policies for public access
*/

-- Create customers table
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  mobile_number text NOT NULL,
  address text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create aggregate_purchases table
CREATE TABLE IF NOT EXISTS aggregate_purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_number text UNIQUE NOT NULL,
  customer_id uuid REFERENCES customers(id) ON DELETE RESTRICT,
  truck_number text NOT NULL,
  royalty_number text NOT NULL,
  royalty_ton decimal(10,2) NOT NULL,
  material_name text NOT NULL,
  price_per_ton decimal(10,2) NOT NULL,
  gross_weight_kg decimal(10,2) NOT NULL,
  tare_weight_kg decimal(10,2) NOT NULL,
  net_weight_ton decimal(10,2) NOT NULL,
  total_amount decimal(12,2) NOT NULL,
  bill_date date DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create aggregate_payments table
CREATE TABLE IF NOT EXISTS aggregate_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id uuid REFERENCES aggregate_purchases(id) ON DELETE CASCADE,
  amount_paid decimal(12,2) NOT NULL,
  payment_date date DEFAULT CURRENT_DATE,
  payment_mode text DEFAULT 'Cash',
  remarks text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE aggregate_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE aggregate_payments ENABLE ROW LEVEL SECURITY;

-- Create policies for public access
CREATE POLICY "Allow public read access to customers"
  ON customers FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to customers"
  ON customers FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to customers"
  ON customers FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from customers"
  ON customers FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to aggregate_purchases"
  ON aggregate_purchases FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to aggregate_purchases"
  ON aggregate_purchases FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to aggregate_purchases"
  ON aggregate_purchases FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from aggregate_purchases"
  ON aggregate_purchases FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to aggregate_payments"
  ON aggregate_payments FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to aggregate_payments"
  ON aggregate_payments FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to aggregate_payments"
  ON aggregate_payments FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from aggregate_payments"
  ON aggregate_payments FOR DELETE
  TO public
  USING (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_aggregate_purchases_customer_id ON aggregate_purchases(customer_id);
CREATE INDEX IF NOT EXISTS idx_aggregate_purchases_bill_number ON aggregate_purchases(bill_number);
CREATE INDEX IF NOT EXISTS idx_aggregate_purchases_bill_date ON aggregate_purchases(bill_date);
CREATE INDEX IF NOT EXISTS idx_aggregate_payments_bill_id ON aggregate_payments(bill_id);
CREATE INDEX IF NOT EXISTS idx_customers_mobile ON customers(mobile_number);