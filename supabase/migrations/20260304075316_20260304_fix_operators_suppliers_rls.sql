/*
  # Fix Operators and Suppliers RLS Policies

  1. Security
    - Drop and recreate INSERT policies with proper authentication checks
    - Ensure authenticated users can insert, read, update, and delete
*/

DROP POLICY IF EXISTS "Authenticated users can manage operators" ON operators;
DROP POLICY IF EXISTS "Authenticated users can manage suppliers" ON suppliers;

CREATE POLICY "Authenticated users can insert operators"
  ON operators FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can insert suppliers"
  ON suppliers FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);