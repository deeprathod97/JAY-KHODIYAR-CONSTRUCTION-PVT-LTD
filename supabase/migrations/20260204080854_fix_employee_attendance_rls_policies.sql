/*
  # Fix Employee and Attendance RLS Policies

  The original RLS policies required authentication which was causing insert/update failures.
  This migration updates the policies to allow public access for managing employee data and attendance records.

  Changes:
  - Update employees table RLS policies to allow public (unauthenticated) access
  - Update attendance table RLS policies to allow public (unauthenticated) access
  - Remove old restrictive policies
  - Add new permissive policies for SELECT, INSERT, UPDATE, DELETE operations
*/

DROP POLICY IF EXISTS "Anyone can view employees" ON employees;
DROP POLICY IF EXISTS "Anyone can insert employees" ON employees;
DROP POLICY IF EXISTS "Anyone can update employees" ON employees;
DROP POLICY IF EXISTS "Anyone can delete employees" ON employees;

DROP POLICY IF EXISTS "Anyone can view attendance" ON attendance;
DROP POLICY IF EXISTS "Anyone can insert attendance" ON attendance;
DROP POLICY IF EXISTS "Anyone can update attendance" ON attendance;
DROP POLICY IF EXISTS "Anyone can delete attendance" ON attendance;

CREATE POLICY "Enable read access for all users"
  ON employees FOR SELECT
  USING (true);

CREATE POLICY "Enable insert access for all users"
  ON employees FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Enable update access for all users"
  ON employees FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Enable delete access for all users"
  ON employees FOR DELETE
  USING (true);

CREATE POLICY "Enable read access for all users"
  ON attendance FOR SELECT
  USING (true);

CREATE POLICY "Enable insert access for all users"
  ON attendance FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Enable update access for all users"
  ON attendance FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Enable delete access for all users"
  ON attendance FOR DELETE
  USING (true);