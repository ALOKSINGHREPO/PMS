-- Tank minimum-stock migration (MySQL 8+).
-- Safe to run once on environments that use either `fuel_tank` or `fuel_tanks`.

SET @tank_table = (
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = DATABASE()
      AND table_name IN ('fuel_tank', 'fuel_tanks')
    ORDER BY FIELD(table_name, 'fuel_tank', 'fuel_tanks')
    LIMIT 1
);

SET @add_minimum_level = IF(
    @tank_table IS NULL,
    'SELECT ''No fuel tank table found'' AS warning_message',
    CONCAT(
        'ALTER TABLE `', @tank_table,
        '` ADD COLUMN IF NOT EXISTS `minimum_level` DECIMAL(12,2) NOT NULL DEFAULT 0.00 ',
        'COMMENT ''Fuel quantity at which a reorder alert is shown'''
    )
);

PREPARE tank_statement FROM @add_minimum_level;
EXECUTE tank_statement;
DEALLOCATE PREPARE tank_statement;

-- These fields provide the unit used by the tank form (L, Kg, or kWh).
-- Existing values are preserved; only missing columns are added.
ALTER TABLE `fuel_types`
    ADD COLUMN IF NOT EXISTS `code` VARCHAR(20) NULL,
    ADD COLUMN IF NOT EXISTS `category` VARCHAR(30) NULL,
    ADD COLUMN IF NOT EXISTS `unit` VARCHAR(20) NOT NULL DEFAULT 'Liters';

-- Optional normalization for existing fuel types whose unit is blank.
UPDATE `fuel_types`
SET `unit` = CASE UPPER(`name`)
    WHEN 'CNG' THEN 'Kg'
    WHEN 'LPG' THEN 'Kg'
    WHEN 'ELECTRIC CHARGING' THEN 'kWh'
    ELSE 'Liters'
END
WHERE `unit` IS NULL OR TRIM(`unit`) = '';
