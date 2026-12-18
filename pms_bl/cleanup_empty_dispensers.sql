-- SQL Script to clean up empty fuel_dispenser records
-- This will remove records where all key fields are NULL except timestamps

USE pms;

-- Delete records where name is NULL (these are likely empty/incomplete records)
DELETE FROM fuel_dispenser 
WHERE name IS NULL 
  AND dispenser_code IS NULL 
  AND status IS NULL 
  AND location IS NULL;

-- Alternative: Delete records where only timestamps exist
DELETE FROM fuel_dispenser 
WHERE id IS NOT NULL 
  AND tenant_id IS NULL 
  AND branch_id IS NULL 
  AND name IS NULL 
  AND dispenser_code IS NULL;

-- Check remaining records
SELECT * FROM fuel_dispenser;

-- If you want to see how many records will be deleted before running:
-- SELECT COUNT(*) FROM fuel_dispenser 
-- WHERE name IS NULL 
--   AND dispenser_code IS NULL 
--   AND status IS NULL 
--   AND location IS NULL;