/*
  # Fix Operators and Suppliers RLS Policies for Public Access

  1. Security
    - Remove authenticated requirement since app doesn't have auth system
    - Allow public insert for operators and suppliers
*/

DROP POLICY IF EXISTS "Authenticated users can insert operators" ON operators;
DROP POLICY IF EXISTS "Authenticated users can insert suppliers" ON suppliers;

CREATE POLICY "Anyone can insert operators"
  ON operators FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can insert suppliers"
  ON suppliers FOR INSERT
  WITH CHECK (true);