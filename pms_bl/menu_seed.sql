-- Menu Seed Script for PMS - Updated to match existing table structure
-- Run this in your MySQL/MariaDB database

-- Update existing menu items with roles
UPDATE menu_item SET roles = 'ADMIN,MANAGER,ATTENDANT' WHERE menu_id IN ('dashboard', 'fule-sale', 'staff', 'product-sale', 'fule-stock', 'product-stock');
UPDATE menu_item SET roles = 'ADMIN,MANAGER' WHERE menu_id IN ('tenant', 'branch', 'employee', 'tank', 'dispenser', 'fuel', 'lubricants', 'others', 'stock_report', 'sale_report');
UPDATE menu_item SET roles = 'ADMIN' WHERE menu_id IN ('settings', 'user_mgmt', 'create_user', 'teams', 'position', 'report');

-- Add fuel dispensers menu item if it doesn't exist
INSERT IGNORE INTO menu_item (menu_id, name, parent_id, title, caption, type, url, roles) VALUES
('fuel-dispensers', 'dispenser', 'master_config', 'Fuel Dispensers', 'Dispenser Management', 'item', '/fuel/dispenser', 'ADMIN,MANAGER,ATTENDANT');

-- Add dispenser-tank mapping menu item for advanced configuration
INSERT IGNORE INTO menu_item (menu_id, name, parent_id, title, caption, type, url, roles) VALUES
('dispenser-tank-mapping', 'dispenser-tank-mapping', 'master_config', 'Dispenser Tank Mapping', 'Multi-Tank Dispenser Configuration', 'item', '/fuel/dispenser-tank-mapping', 'ADMIN,MANAGER');

-- Map the existing tenant row to the Company menu (tenant data is the company)
UPDATE menu_item SET title = 'Company', caption = 'Company', icon = 'BusinessOutlinedIcon', url = '/company/company-details', sort_order = 60 WHERE menu_id = 'tenant';

-- Add User Management menu group and item
INSERT IGNORE INTO menu_item (menu_id, name, parent_id, title, caption, type, icon, roles, sort_order) VALUES
('user_mgmt', 'user_mgmt', 'settings', 'User Management', 'User Management', 'group', 'PeopleOutlinedIcon', 'ADMIN,TENANT_OWNER', 10);
INSERT IGNORE INTO menu_item (menu_id, name, parent_id, title, caption, type, icon, url, roles, sort_order) VALUES
('user_list', 'user_list', 'user_mgmt', 'Users', 'User List', 'item', 'PeopleOutlinedIcon', '/settings/user', 'ADMIN,TENANT_OWNER', 10);
