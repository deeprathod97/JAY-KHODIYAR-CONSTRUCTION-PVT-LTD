/*
  # Insert Bitumen Type Prices

  Inserts all bitumen grades with their prices for Damar Road project.
  Categories: 'vg', 'pg', 'oxidized', 'emulsion', 'cutback'
*/

INSERT INTO bitumen_types (grade, category, price) VALUES
('VG-10', 'vg', 4200),
('VG-20', 'vg', 4250),
('VG-30', 'vg', 4350),
('VG-40', 'vg', 4500),
('30/40', 'pg', 4550),
('60/70', 'pg', 4350),
('80/100', 'pg', 4200),
('RS-1', 'emulsion', 3950),
('RS-2', 'emulsion', 4100),
('MS', 'emulsion', 3900),
('SS-1', 'emulsion', 3800),
('SS-2', 'emulsion', 3750),
('RC-70', 'cutback', 4250),
('RC-250', 'cutback', 4350),
('MC-30', 'cutback', 4150),
('MC-70', 'cutback', 4300),
('SC-70', 'cutback', 4100),
('85/25', 'oxidized', 4600),
('90/15', 'oxidized', 4700),
('115/15', 'oxidized', 4800)
ON CONFLICT (grade) DO UPDATE SET price = EXCLUDED.price;