# PMS User Guide - Complete Workflow

## Table of Contents
1. [Initial Configuration](#initial-configuration)
2. [Fuel Management Setup](#fuel-management-setup)
3. [Staff Management](#staff-management)
4. [Recording Sales](#recording-sales)
5. [Reports & Monitoring](#reports--monitoring)

---

## Initial Configuration

### 1. Create Company
**Menu:** Company → Company Details → Create Company

**Required Fields:**
- Company Code (unique identifier)
- Company Name
- Address
- Contact Information
- Tax Number (if applicable)

### 2. Create Branch
**Menu:** Company → Branch Details → Create Branch

**Required Fields:**
- Branch Code
- Branch Name
- Address
- Contact Details
- Link to Company

### 3. Create Users
**Menu:** Settings → User → Create User

**Required Fields:**
- Username
- Password
- Email
- Role (ADMIN, MANAGER, STAFF, etc.)
- Assign to Branch

---

## Fuel Management Setup

### Step 1: Create Fuel Types
**Menu:** Fuel Management → Fuel Price → Create Fuel Price

**Required Fields:**
- Fuel Type (e.g., PETROL, DIESEL, POWER PETROL)
- Price per Liter
- Effective Date

### Step 2: Create Fuel Tanks
**Menu:** Fuel Management → Tank Monitoring → Tanks Tab → Add Tank

**Required Fields:**
- Tank Number
- Tank Name
- Capacity (in liters)
- Fuel Type (select from created types)
- Current Level
- Status (ACTIVE/INACTIVE)

### Step 3: Create Fuel Dispensers
**Menu:** Fuel Management → Fuel Dispensers → Create Dispenser

**Required Fields:**
- Dispenser Number
- Dispenser Name
- Location/Description
- Status (ACTIVE/INACTIVE)

### Step 4: Create Nozzles
**Menu:** Fuel Management → Nozzles → Add Nozzle

**Required Fields:**
- Nozzle Number
- Nozzle Name
- Dispenser (select from created dispensers)
- Tank (select from created tanks)
- Fuel Type (auto-filled based on tank)
- Flow Rate (L/min)
- Status (ACTIVE/INACTIVE)

### Step 5: Assign Staff to Nozzles
**Menu:** Fuel Management → Nozzle Assignment

**Process:**
1. Select a nozzle from the dropdown
2. View currently assigned staff (if any)
3. Select a staff member to assign
4. Click "Assign Staff"
5. To remove assignment, click "Remove" button

**Important:** Only assigned staff can record fuel sales through that nozzle.

---

## Staff Management

### Create Staff
**Menu:** Staff → Staff Details → Create Staff

**Required Fields:**
- Staff Code (unique)
- First Name
- Last Name
- Phone Number
- Email
- Position (optional)
- Team (optional)
- Branch Assignment
- Status (ACTIVE/INACTIVE)

### Staff Roles
- **ADMIN:** Full system access
- **MANAGER:** Can manage operations, view reports
- **STAFF:** Can record sales, view assigned data

---

## Product Management

### Create Products
**Menu:** Product Management → Products → Add Product

**Required Fields:**
- Product Code (unique identifier)
- Product Name
- Category (General, Fuel, Lubricant, Accessory, Food, Beverage)
- Unit of Measure (PCS, Liters, KG, Box, Pack)
- Unit Price
- Tax Rate (%)
- Reorder Level
- Status (ACTIVE/INACTIVE)

### View Products
**Menu:** Product Management → Products

**Features:**
- View all products in a table
- Search by code, name, or category
- Edit existing products
- Delete products (with confirmation)

---

## Stock Management

### Product Stock Ledger
**Menu:** Stock Management → Product Stock

**Purpose:** Track stock movements for products (purchase, sale, adjustment)

**Transaction Types:**
- **PURCHASE:** Adding stock to inventory
- **SALE:** Stock sold (auto-created from product sales)
- **ADJUSTMENT:** Manual stock corrections

**Recording Stock Transactions:**
1. Select Product from dropdown
2. Product Name auto-fills
3. Select Transaction Type
4. Enter In Quantity (for purchases)
5. Enter Out Quantity (for sales)
6. Enter Balance (current stock level)
7. Unit Price auto-fills from product master
8. Enter Reference Number (optional)
9. Add Remarks
10. Click Save

### View Stock Ledger
**Menu:** Stock Management → Product Stock

**Features:**
- View all stock transactions in a table
- Color-coded transaction types (Purchase=Green, Sale=Red, Adjustment=Yellow)
- Search by product, type, or reference
- Edit existing entries
- Delete entries (with confirmation)

---

## Recording Sales

### Fuel Sale Workflow

#### Prerequisites
1. Staff must be assigned to a nozzle
2. Tank must have sufficient fuel
3. Fuel price must be configured

#### Recording a Fuel Sale
**Menu:** Sale → Fuel Sales → Fuel Sale List → New Sale

**Process:**
1. **Select Date & Time** - Auto-filled with current date/time
2. **Select Nozzle** - Dropdown shows nozzles assigned to current staff
3. **Staff Auto-fill** - Automatically selects the logged-in staff
4. **Fuel Type Auto-fill** - Automatically populated based on nozzle
5. **Price Auto-fill** - Automatically populated based on fuel type
6. **Enter Quantity** - Amount of fuel dispensed (in liters)
7. **Opening Stock** - Auto-filled from tank current level
8. **Closing Stock** - Auto-calculated (Opening - Quantity)
9. **Total Amount** - Auto-calculated (Quantity × Price)
10. **Select Payment Method** - CASH, CARD, UPI, or CREDIT
11. **Click Save**

**What happens when you save:**
- Fuel sale record is created
- Tank stock is automatically reduced by the quantity sold
- Tank transaction is automatically recorded (SALE type)
- Staff assignment is validated

#### Viewing Fuel Sales History
**Menu:** Sale → Fuel Sales → Fuel Sale List

**Features:**
- View all fuel sales
- Search by nozzle, fuel type, or staff
- Edit existing sales
- Delete sales (with confirmation)

### Product Sale Workflow

#### Recording a Product Sale
**Menu:** Sale → Product Sale → Create Product Sale

**Process:**
1. Select Product
2. Enter Quantity
3. Enter Price per Unit
4. Select Tax Rate (if applicable)
5. Enter Discount (if any)
6. Total Amount is auto-calculated
7. Select Payment Mode
8. Click Save

---

## Reports & Monitoring

### Tank Monitoring Dashboard
**Menu:** Fuel Management → Tank Monitoring

**Features:**
- Real-time tank levels
- Fill percentage with color coding
- Low stock warnings (< 20%)
- Tank status indicators
- Auto-refresh every 30 seconds

**Tabs:**
- **Monitoring:** Real-time tank levels
- **Tanks:** Manage tank configurations (add, edit, delete)

### Tank Transactions
**Menu:** Fuel Management → Tank Transaction

**Transaction Types:**
- **FILLING:** Adding fuel to tank
- **SALE:** Fuel sold (auto-created from fuel sales)
- **ADJUSTMENT:** Manual stock corrections

**Recording a Tank Filling:**
1. Select Tank
2. Select Transaction Type: FILLING
3. Enter Quantity (amount added)
4. Enter Remarks
5. Click Save

### Daily Sales Report
**Menu:** Reports → Daily Sales Report

**Features:**
- Select date for report
- View fuel sales summary
- View product sales summary
- Payment mode breakdown (Cash, Card, UPI, Credit)
- Total expenses
- Net amount calculation

### Tank Level Report
**Menu:** Reports → Tank Level Report

**Features:**
- Select date range
- View tank level history
- Summary statistics

### Fuel Dispenser Report
**Menu:** Reports → Fuel Dispenser Report

**Features:**
- Select date range
- View dispenser usage details
- Summary statistics

---

## Financial Management

### Cash Register
**Menu:** Financial → Cash Register

**Process:**
1. **Open Register:** Enter opening balance
2. **Record Sales:** Sales are automatically recorded
3. **Record Expenses:** Add daily expenses
4. **Close Register:** Enter closing balance
5. **View Summary:** Total sales, expenses, cash in drawer

### Expenses
**Menu:** Financial → Expenses

**Process:**
1. Select Expense Category
2. Enter Date
3. Enter Amount
4. Select Payment Mode
5. Enter Vendor details (optional)
6. Enter Invoice Number (optional)
7. Add Description
8. Click Save

### Credit Customers
**Menu:** Financial → Credit Customers

**Process:**
1. Create Credit Customer Profile
   - Customer Code
   - Customer Name
   - Company Name
   - Contact Details
   - Credit Limit
2. Record Credit Transactions
   - Select Customer
   - Transaction Type (SALE, PAYMENT, ADJUSTMENT)
   - Enter Amount
   - Add Remarks

---

## Quick Reference

### Menu Structure
```
Dashboard
├── Dashboard

Sale
├── Fuel Sales (History + New Sale)
├── Product Sales
├── Cash Register

Fuel Management
├── Tank Monitoring (Real-time + Tank Management)
├── Tank Transaction
├── Fuel Dispensers
├── Nozzles
├── Nozzle Assignment
└── Fuel Price

Product Management
└── Products (Create, Edit, Delete)

Stock Management
├── Product Stock Ledger
└── Fuel Stock

Financial
├── Cash Register
├── Expenses
├── Credit Customers
└── Credit Transactions

Reports
├── Daily Sales Report
├── Tank Level Report
└── Fuel Dispenser Report

Settings
├── User Management
├── Team Management
├── Position Management
├── Role Management
├── Permission Management
└── Menu Permissions
```

### Important Notes

1. **Nozzle-Staff Assignment:** Staff can only record sales through nozzles they are assigned to
2. **Auto Stock Deduction:** Fuel sales automatically deduct from tank stock
3. **Tank Transactions:** Every fuel sale creates a tank transaction automatically
4. **Real-time Monitoring:** Tank dashboard refreshes every 30 seconds
5. **Low Stock Alert:** Tanks below 20% show warning in red

### Troubleshooting

**Issue:** Cannot record fuel sale
**Solution:** 
- Check if staff is assigned to the selected nozzle
- Verify tank has sufficient fuel
- Ensure fuel price is configured

**Issue:** Tank not showing in dashboard
**Solution:**
- Check tank status is ACTIVE
- Verify tank is linked to correct branch
- Refresh the dashboard

**Issue:** Nozzle not appearing in dropdown
**Solution:**
- Check nozzle status is ACTIVE
- Verify staff is assigned to the nozzle
- Ensure nozzle is linked to correct branch

---

## Support

For issues or questions, contact system administrator.
