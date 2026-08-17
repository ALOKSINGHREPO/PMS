-- Multi-Tenant Sample Data for Testing Authentication
-- This script creates sample tenants and users for testing

-- Sample Tenants
INSERT INTO `tenant_details` (`name`, `display_name`, `business_type`, `contact_person`, `contact_email`, `contact_phone`, `address_line1`, `city`, `state`, `pincode`, `subscription_plan`, `currency_code`, `timezone`, `is_active`) VALUES
('Shell Petroleum Pvt Ltd', 'Shell Station - Main Branch', 'Petrol Pump', 'John Manager', 'manager@shell.com', '9876543210', '123 Highway Road, Bandra', 'Mumbai', 'Maharashtra', '400001', 'Pro', 'INR', 'Asia/Kolkata', 1),
('BP Energy Solutions', 'BP Fuel Station - Downtown', 'Petrol Pump', 'Sarah Admin', 'admin@bpenergy.com', '9876543211', '456 City Center, Connaught Place', 'Delhi', 'Delhi', '110001', 'Basic', 'INR', 'Asia/Kolkata', 1),
('Reliance Petroleum', 'Reliance Petrol - Airport', 'Mixed', 'Mike Supervisor', 'supervisor@reliance.com', '9876543212', '789 Airport Road, Devanahalli', 'Bangalore', 'Karnataka', '560001', 'Enterprise', 'INR', 'Asia/Kolkata', 1);

-- Sample Branches
INSERT INTO `branch_details` (`tenant_id`, `name`, `address_line1`, `city`, `state`, `pincode`, `phone`, `email`, `is_active`) VALUES
(1, 'Shell - Main Branch', '123 Highway Road', 'Mumbai', 'Maharashtra', '400001', '022-12345678', 'main@shell.com', 1),
(1, 'Shell - City Branch', '124 City Road', 'Mumbai', 'Maharashtra', '400002', '022-12345679', 'city@shell.com', 1),
(2, 'BP - Downtown', '456 City Center', 'Delhi', 'Delhi', '110001', '011-87654321', 'downtown@bpenergy.com', 1),
(3, 'Reliance - Airport', '789 Airport Road', 'Bangalore', 'Karnataka', '560001', '080-98765432', 'airport@reliance.com', 1);

-- Sample Users with proper tenant relationships
INSERT INTO `user_master` (`tenant_id`, `branch_id`, `username`, `email`, `password`, `full_name`, `role`, `is_active`, `created_at`, `updated_at`) VALUES
-- Shell Petroleum Users
(1, 1, 'shell_admin', 'admin@shell.com', 'admin123', 'Shell Administrator', 'ADMIN', 1, NOW(), NOW()),
(1, 1, 'shell_manager', 'manager@shell.com', 'manager123', 'Shell Branch Manager', 'MANAGER', 1, NOW(), NOW()),
(1, 2, 'shell_attendant', 'attendant@shell.com', 'attendant123', 'Shell Fuel Attendant', 'ATTENDANT', 1, NOW(), NOW()),

-- BP Energy Users  
(2, 3, 'bp_admin', 'admin@bpenergy.com', 'admin123', 'BP Administrator', 'ADMIN', 1, NOW(), NOW()),
(2, 3, 'bp_manager', 'manager@bpenergy.com', 'manager123', 'BP Branch Manager', 'MANAGER', 1, NOW(), NOW()),
(2, 3, 'bp_attendant', 'attendant@bpenergy.com', 'attendant123', 'BP Fuel Attendant', 'ATTENDANT', 1, NOW(), NOW()),

-- Reliance Petroleum Users
(3, 4, 'reliance_admin', 'admin@reliance.com', 'admin123', 'Reliance Administrator', 'ADMIN', 1, NOW(), NOW()),
(3, 4, 'reliance_manager', 'manager@reliance.com', 'manager123', 'Reliance Branch Manager', 'MANAGER', 1, NOW(), NOW()),
(3, 4, 'reliance_attendant', 'attendant@reliance.com', 'attendant123', 'Reliance Fuel Attendant', 'ATTENDANT', 1, NOW(), NOW());

-- Verify data was inserted
SELECT 
    u.id, u.username, u.full_name, u.role,
    t.name as tenant_name, t.display_name as tenant_display,
    b.name as branch_name,
    u.is_active as user_active, t.is_active as tenant_active
FROM user_master u
JOIN tenant_details t ON u.tenant_id = t.id
LEFT JOIN branch_details b ON u.branch_id = b.id
ORDER BY t.name, u.role;
