-- Sample Users for Testing Authentication
-- Use this script to create test users in your database

-- Insert sample users
INSERT INTO `user_master` (`tenant_id`, `branch_id`, `username`, `email`, `password`, `full_name`, `role`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 1, 'admin', 'admin@petropump.com', 'admin123', 'System Administrator', 'ADMIN', 1, NOW(), NOW()),
(1, 1, 'manager', 'manager@petropump.com', 'manager123', 'Station Manager', 'MANAGER', 1, NOW(), NOW()),
(1, 1, 'attendant', 'attendant@petropump.com', 'attendant123', 'Fuel Attendant', 'ATTENDANT', 1, NOW(), NOW());

-- Verify users were inserted
SELECT * FROM user_master WHERE username IN ('admin', 'manager', 'attendant');
