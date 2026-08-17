-- =====================================================
-- COMPLETE PETROL PUMP MANAGEMENT SYSTEM DATABASE SCHEMA
-- =====================================================

-- Drop existing database if exists
DROP DATABASE IF EXISTS pms_bl;
CREATE DATABASE pms_bl;
USE pms_bl;

-- =====================================================
-- 1. MASTER DATA TABLES
-- =====================================================

-- Tenant Details (Multi-tenancy support)
CREATE TABLE `tenant_details` (
  `id` BIGINT(20) NOT NULL AUTO_INCREMENT,
  `tenant_name` VARCHAR(100) NOT NULL,
  `contact_person` VARCHAR(100),
  `email` VARCHAR(100),
  `phone` VARCHAR(20),
  `address` TEXT,
  `gst_number` VARCHAR(50),
  `pan_number` VARCHAR(20),
  `license_number` VARCHAR(50),
  `status` ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED') DEFAULT 'ACTIVE',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `gst_number` (`gst_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Branch Details
CREATE TABLE `branch_details` (
  `id` BIGINT(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` BIGINT(20) NOT NULL,
  `branch_name` VARCHAR(100) NOT NULL,
  `branch_code` VARCHAR(50) NOT NULL,
  `address` TEXT,
  `city` VARCHAR(50),
  `state` VARCHAR(50),
  `pincode` VARCHAR(10),
  `phone` VARCHAR(20),
  `email` VARCHAR(100),
  `manager_name` VARCHAR(100),
  `status` ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `tenant_id` (`tenant_id`),
  UNIQUE KEY `branch_code` (`branch_code`),
  CONSTRAINT `branch_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_details` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Position Master (Job Roles)
CREATE TABLE `position_master` (
  `id` BIGINT(20) NOT NULL AUTO_INCREMENT,
  `position_name` VARCHAR(100) NOT NULL,
  `description` TEXT,
  `status` ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Team Master
CREATE TABLE `team_master` (
  `id` BIGINT(20) NOT NULL AUTO_INCREMENT,
  `team_name` VARCHAR(100) NOT NULL,
  `description` TEXT,
  `status` ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Staff Details
CREATE TABLE `staff_details` (
  `id` BIGINT(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` BIGINT(20) NOT NULL,
  `branch_id` BIGINT(20) NOT NULL,
  `employee_code` VARCHAR(50) NOT NULL,
  `first_name` VARCHAR(50) NOT NULL,
  `last_name` VARCHAR(50),
  `email` VARCHAR(100),
  `phone` VARCHAR(20) NOT NULL,
  `date_of_birth` DATE,
  `gender` ENUM('MALE', 'FEMALE', 'OTHER'),
  `address` TEXT,
  `position_id` BIGINT(20),
  `team_id` BIGINT(20),
  `joining_date` DATE NOT NULL,
  `salary` DECIMAL(10,2),
  `status` ENUM('ACTIVE', 'INACTIVE', 'RESIGNED', 'TERMINATED') DEFAULT 'ACTIVE',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `employee_code` (`employee_code`),
  KEY `tenant_id` (`tenant_id`),
  KEY `branch_id` (`branch_id`),
  KEY `position_id` (`position_id`),
  KEY `team_id` (`team_id`),
  CONSTRAINT `staff_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_details` (`id`),
  CONSTRAINT `staff_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `branch_details` (`id`),
  CONSTRAINT `staff_ibfk_3` FOREIGN KEY (`position_id`) REFERENCES `position_master` (`id`),
  CONSTRAINT `staff_ibfk_4` FOREIGN KEY (`team_id`) REFERENCES `team_master` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- User Master (Login credentials)
CREATE TABLE `user_master` (
  `id` BIGINT(20) NOT NULL AUTO_INCREMENT,
  `staff_id` BIGINT(20) NOT NULL,
  `username` VARCHAR(50) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('ADMIN', 'MANAGER', 'OPERATOR', 'ACCOUNTANT', 'VIEWER') NOT NULL,
  `last_login` TIMESTAMP NULL,
  `status` ENUM('ACTIVE', 'INACTIVE', 'LOCKED') DEFAULT 'ACTIVE',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  KEY `staff_id` (`staff_id`),
  CONSTRAINT `user_ibfk_1` FOREIGN KEY (`staff_id`) REFERENCES `staff_details` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- 2. FUEL MANAGEMENT TABLES
-- =====================================================

-- Fuel Types
CREATE TABLE `fuel_types` (
  `id` BIGINT(20) NOT NULL AUTO_INCREMENT,
  `fuel_name` VARCHAR(50) NOT NULL,
  `fuel_code` VARCHAR(20) NOT NULL,
  `description` TEXT,
  `unit` VARCHAR(20) DEFAULT 'LITER',
  `status` ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `fuel_code` (`fuel_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Fuel Price History
CREATE TABLE `fuel_price_history` (
  `id` BIGINT(20) NOT NULL AUTO_INCREMENT,
  `fuel_type_id` BIGINT(20) NOT NULL,
  `price` DECIMAL(10,2) NOT NULL,
  `effective_date` DATE NOT NULL,
  `created_by` BIGINT(20),
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fuel_type_id` (`fuel_type_id`),
  KEY `created_by` (`created_by`),
  CONSTRAINT `fuel_price_ibfk_1` FOREIGN KEY (`fuel_type_id`) REFERENCES `fuel_types` (`id`),
  CONSTRAINT `fuel_price_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `user_master` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Fuel Tanks
CREATE TABLE `fuel_tanks` (
  `id` BIGINT(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` BIGINT(20) NOT NULL,
  `branch_id` BIGINT(20) NOT NULL,
  `tank_number` VARCHAR(50) NOT NULL,
  `fuel_type_id` BIGINT(20) NOT NULL,
  `capacity` DECIMAL(12,2) NOT NULL,
  `current_level` DECIMAL(12,2) DEFAULT 0,
  `minimum_level` DECIMAL(12,2) DEFAULT 0,
  `status` ENUM('ACTIVE', 'INACTIVE', 'MAINTENANCE') DEFAULT 'ACTIVE',
  `last_refill_date` DATE,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `tank_number` (`tank_number`),
  KEY `tenant_id` (`tenant_id`),
  KEY `branch_id` (`branch_id`),
  KEY `fuel_type_id` (`fuel_type_id`),
  CONSTRAINT `tank_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_details` (`id`),
  CONSTRAINT `tank_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `branch_details` (`id`),
  CONSTRAINT `tank_ibfk_3` FOREIGN KEY (`fuel_type_id`) REFERENCES `fuel_types` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Fuel Dispensers (Nozzles/Pumps)
CREATE TABLE `fuel_dispenser` (
  `id` BIGINT(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` BIGINT(20) NOT NULL,
  `branch_id` BIGINT(20) NOT NULL,
  `dispenser_code` VARCHAR(50) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `tank_id` BIGINT(20) NOT NULL,
  `nozzle_number` VARCHAR(20),
  `status` ENUM('ACTIVE', 'INACTIVE', 'MAINTENANCE') DEFAULT 'ACTIVE',
  `last_calibration_date` DATE,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `dispenser_code` (`dispenser_code`),
  KEY `tenant_id` (`tenant_id`),
  KEY `branch_id` (`branch_id`),
  KEY `tank_id` (`tank_id`),
  CONSTRAINT `dispenser_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_details` (`id`),
  CONSTRAINT `dispenser_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `branch_details` (`id`),
  CONSTRAINT `dispenser_ibfk_3` FOREIGN KEY (`tank_id`) REFERENCES `fuel_tanks` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tank Transactions (Refills/Adjustments)
CREATE TABLE `tank_transactions` (
  `id` BIGINT(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` BIGINT(20) NOT NULL,
  `branch_id` BIGINT(20) NOT NULL,
  `tank_id` BIGINT(20) NOT NULL,
  `transaction_type` ENUM('REFILL', 'ADJUSTMENT', 'TRANSFER', 'LOSS') NOT NULL,
  `quantity` DECIMAL(12,2) NOT NULL,
  `opening_level` DECIMAL(12,2) NOT NULL,
  `closing_level` DECIMAL(12,2) NOT NULL,
  `transaction_date` DATETIME NOT NULL,
  `supplier_name` VARCHAR(100),
  `invoice_number` VARCHAR(50),
  `rate_per_liter` DECIMAL(10,2),
  `total_amount` DECIMAL(12,2),
  `remarks` TEXT,
  `created_by` BIGINT(20),
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `tenant_id` (`tenant_id`),
  KEY `branch_id` (`branch_id`),
  KEY `tank_id` (`tank_id`),
  KEY `created_by` (`created_by`),
  CONSTRAINT `tank_trans_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_details` (`id`),
  CONSTRAINT `tank_trans_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `branch_details` (`id`),
  CONSTRAINT `tank_trans_ibfk_3` FOREIGN KEY (`tank_id`) REFERENCES `fuel_tanks` (`id`),
  CONSTRAINT `tank_trans_ibfk_4` FOREIGN KEY (`created_by`) REFERENCES `user_master` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Fuel Sales
CREATE TABLE `fuel_sales` (
  `id` BIGINT(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` BIGINT(20) NOT NULL,
  `branch_id` BIGINT(20) NOT NULL,
  `dispenser_id` BIGINT(20) NOT NULL,
  `staff_id` BIGINT(20) NOT NULL,
  `fuel_type_id` BIGINT(20) NOT NULL,
  `sale_date` DATETIME NOT NULL,
  `quantity` DECIMAL(10,2) NOT NULL,
  `price_per_liter` DECIMAL(10,2) NOT NULL,
  `total_amount` DECIMAL(12,2) GENERATED ALWAYS AS (`quantity` * `price_per_liter`) STORED,
  `payment_mode` ENUM('CASH', 'CARD', 'UPI', 'CREDIT') DEFAULT 'CASH',
  `vehicle_number` VARCHAR(50),
  `customer_name` VARCHAR(100),
  `customer_phone` VARCHAR(20),
  `opening_stock` DECIMAL(10,2) NOT NULL,
  `closing_stock` DECIMAL(10,2) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `tenant_id` (`tenant_id`),
  KEY `branch_id` (`branch_id`),
  KEY `dispenser_id` (`dispenser_id`),
  KEY `staff_id` (`staff_id`),
  KEY `fuel_type_id` (`fuel_type_id`),
  KEY `sale_date` (`sale_date`),
  CONSTRAINT `fuel_sales_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_details` (`id`),
  CONSTRAINT `fuel_sales_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `branch_details` (`id`),
  CONSTRAINT `fuel_sales_ibfk_3` FOREIGN KEY (`dispenser_id`) REFERENCES `fuel_dispenser` (`id`),
  CONSTRAINT `fuel_sales_ibfk_4` FOREIGN KEY (`staff_id`) REFERENCES `staff_details` (`id`),
  CONSTRAINT `fuel_sales_ibfk_5` FOREIGN KEY (`fuel_type_id`) REFERENCES `fuel_types` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- 3. PRODUCT MANAGEMENT TABLES (Non-Fuel Items)
-- =====================================================

-- Product Master (Lubricants, Accessories, etc.)
CREATE TABLE `product_master` (
  `product_id` BIGINT(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` BIGINT(20) NOT NULL,
  `branch_id` BIGINT(20) NOT NULL,
  `product_code` VARCHAR(50) NOT NULL,
  `product_name` VARCHAR(100) NOT NULL,
  `category` ENUM('LUBRICANT', 'ACCESSORY', 'SPARE_PART', 'FUEL', 'OTHER') NOT NULL,
  `unit_of_measure` VARCHAR(20) DEFAULT 'PIECE',
  `unit_price` DECIMAL(10,2) NOT NULL,
  `tax_rate` DECIMAL(5,2) DEFAULT 0,
  `minimum_stock` INT DEFAULT 0,
  `current_stock` INT DEFAULT 0,
  `status` ENUM('ACTIVE', 'INACTIVE', 'DISCONTINUED') DEFAULT 'ACTIVE',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`product_id`),
  UNIQUE KEY `product_code` (`product_code`),
  KEY `tenant_id` (`tenant_id`),
  KEY `branch_id` (`branch_id`),
  CONSTRAINT `product_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_details` (`id`),
  CONSTRAINT `product_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `branch_details` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Stock Ledger (Inventory Tracking)
CREATE TABLE `stock_ledger` (
  `id` BIGINT(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` BIGINT(20) NOT NULL,
  `branch_id` BIGINT(20) NOT NULL,
  `product_id` BIGINT(20) NOT NULL,
  `transaction_type` ENUM('PURCHASE', 'SALE', 'ADJUSTMENT', 'RETURN', 'DAMAGE') NOT NULL,
  `quantity` INT NOT NULL,
  `opening_stock` INT NOT NULL,
  `closing_stock` INT NOT NULL,
  `transaction_date` DATETIME NOT NULL,
  `reference_number` VARCHAR(50),
  `remarks` TEXT,
  `created_by` BIGINT(20),
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `tenant_id` (`tenant_id`),
  KEY `branch_id` (`branch_id`),
  KEY `product_id` (`product_id`),
  KEY `created_by` (`created_by`),
  CONSTRAINT `stock_ledger_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_details` (`id`),
  CONSTRAINT `stock_ledger_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `branch_details` (`id`),
  CONSTRAINT `stock_ledger_ibfk_3` FOREIGN KEY (`product_id`) REFERENCES `product_master` (`product_id`),
  CONSTRAINT `stock_ledger_ibfk_4` FOREIGN KEY (`created_by`) REFERENCES `user_master` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Product Sales
CREATE TABLE `product_sales` (
  `id` BIGINT(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` BIGINT(20) NOT NULL,
  `branch_id` BIGINT(20) NOT NULL,
  `product_id` BIGINT(20) NOT NULL,
  `staff_id` BIGINT(20) NOT NULL,
  `sale_date` DATETIME NOT NULL,
  `quantity` INT NOT NULL,
  `unit_price` DECIMAL(10,2) NOT NULL,
  `tax_rate` DECIMAL(5,2) DEFAULT 0,
  `discount` DECIMAL(10,2) DEFAULT 0,
  `subtotal` DECIMAL(12,2) GENERATED ALWAYS AS (`quantity` * `unit_price`) STORED,
  `tax_amount` DECIMAL(12,2) GENERATED ALWAYS AS ((`subtotal` - `discount`) * `tax_rate` / 100) STORED,
  `total_amount` DECIMAL(12,2) GENERATED ALWAYS AS (`subtotal` - `discount` + `tax_amount`) STORED,
  `payment_mode` ENUM('CASH', 'CARD', 'UPI', 'CREDIT') DEFAULT 'CASH',
  `customer_name` VARCHAR(100),
  `customer_phone` VARCHAR(20),
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `tenant_id` (`tenant_id`),
  KEY `branch_id` (`branch_id`),
  KEY `product_id` (`product_id`),
  KEY `staff_id` (`staff_id`),
  CONSTRAINT `product_sales_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_details` (`id`),
  CONSTRAINT `product_sales_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `branch_details` (`id`),
  CONSTRAINT `product_sales_ibfk_3` FOREIGN KEY (`product_id`) REFERENCES `product_master` (`product_id`),
  CONSTRAINT `product_sales_ibfk_4` FOREIGN KEY (`staff_id`) REFERENCES `staff_details` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- 4. FINANCIAL MANAGEMENT TABLES
-- =====================================================
 vhrrrrrr;
CREATE INDEX idx_credit_trans_date ON credit_transactions(transaction_date);

-- =====================================================
-- END OF SCHEMA
-- =====================================================
