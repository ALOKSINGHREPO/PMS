-- System Properties Table
-- This table stores all configurable system settings

CREATE TABLE IF NOT EXISTS `system_properties` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `property_key` VARCHAR(100) NOT NULL UNIQUE,
  `property_value` TEXT NOT NULL,
  `property_type` ENUM('STRING', 'NUMBER', 'BOOLEAN', 'JSON') NOT NULL DEFAULT 'STRING',
  `category` VARCHAR(50) NOT NULL DEFAULT 'GENERAL',
  `description` TEXT,
  `is_editable` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_property_key` (`property_key`),
  INDEX `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert default system properties
INSERT INTO `system_properties` (`property_key`, `property_value`, `property_type`, `category`, `description`) VALUES
-- Security Settings
('security.auto_lock_minutes', '15', 'NUMBER', 'SECURITY', 'Auto-lock screen after X minutes of inactivity'),
('security.failed_attempts_limit', '3', 'NUMBER', 'SECURITY', 'Number of failed unlock attempts before logout'),
('security.password_min_length', '6', 'NUMBER', 'SECURITY', 'Minimum password length'),
('security.session_timeout_hours', '8', 'NUMBER', 'SECURITY', 'Session timeout in hours'),

-- Application Settings
('app.name', 'Petrol Pump Management System', 'STRING', 'APPLICATION', 'Application name'),
('app.version', '1.0.0', 'STRING', 'APPLICATION', 'Application version'),
('app.company_name', 'Your Company Name', 'STRING', 'APPLICATION', 'Company name for branding'),
('app.default_currency', 'INR', 'STRING', 'APPLICATION', 'Default currency code'),

-- UI Settings
('ui.items_per_page', '25', 'NUMBER', 'UI', 'Default number of items per page in data tables'),
('ui.theme', 'light', 'STRING', 'UI', 'Default theme (light/dark)'),
('ui.language', 'en', 'STRING', 'UI', 'Default language'),
('ui.date_format', 'dd/MM/yyyy', 'STRING', 'UI', 'Date format for display'),

-- Business Settings
('business.fuel_price_decimal_places', '2', 'NUMBER', 'BUSINESS', 'Decimal places for fuel prices'),
('business.tax_rate', '18.0', 'NUMBER', 'BUSINESS', 'Default tax rate percentage'),
('business.low_stock_threshold', '100', 'NUMBER', 'BUSINESS', 'Low stock alert threshold in liters'),
('business.receipt_footer', 'Thank you for visiting!', 'STRING', 'BUSINESS', 'Default receipt footer text'),

-- Notification Settings
('notification.enable_email', 'true', 'BOOLEAN', 'NOTIFICATION', 'Enable email notifications'),
('notification.enable_sms', 'false', 'BOOLEAN', 'NOTIFICATION', 'Enable SMS notifications'),
('notification.low_stock_alert', 'true', 'BOOLEAN', 'NOTIFICATION', 'Enable low stock alerts'),
('notification.daily_report_email', 'false', 'BOOLEAN', 'NOTIFICATION', 'Send daily sales report via email'),

-- Backup Settings
('backup.auto_backup_enabled', 'true', 'BOOLEAN', 'BACKUP', 'Enable automatic backup'),
('backup.backup_frequency_hours', '24', 'NUMBER', 'BACKUP', 'Backup frequency in hours'),
('backup.retention_days', '30', 'NUMBER', 'BACKUP', 'Number of days to retain backups'),

-- API Settings
('api.rate_limit_per_minute', '100', 'NUMBER', 'API', 'API rate limit per minute'),
('api.max_file_size_mb', '10', 'NUMBER', 'API', 'Maximum file upload size in MB'),
('api.cors_origins', 'http://localhost:3000', 'STRING', 'API', 'CORS allowed origins')

ON DUPLICATE KEY UPDATE 
  property_value = VALUES(property_value),
  property_type = VALUES(property_type),
  category = VALUES(category),
  description = VALUES(description),
  updated_at = CURRENT_TIMESTAMP;
