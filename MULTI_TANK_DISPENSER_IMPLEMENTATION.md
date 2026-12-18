# Multi-Tank Dispenser Implementation

## Overview
This implementation adds support for real-world petrol pump scenarios where one dispenser machine can be connected to multiple underground tanks, with different nozzles dispensing different fuel types (e.g., Power Petrol, Diesel, Normal Petrol).

## Changes Made

### 1. Database Schema Migration
**File:** `database/multi_tank_dispenser_mapping.sql`

- Created new `dispenser_tank_mapping` table to support 1:many dispenser-tank relationships
- Made `tank_id` nullable in `fuel_dispenser` table for backward compatibility
- Added migration logic to transfer existing data to new mapping table
- Removed foreign key constraint from `fuel_dispenser.tank_id`

### 2. Backend Entity Changes

#### FuelDispenserEntity
**File:** `pms_bl/src/main/java/com/pms/entity/FuelDispenserEntity.java`
- Added `dispenserTankMappings` relationship with `@OneToMany` mapping
- Deprecated single `tank_id` field (kept for backward compatibility)
- Added `@JsonManagedReference` for proper JSON serialization

#### DispenserTankMappingEntity (New)
**File:** `pms_bl/src/main/java/com/pms/entity/DispenserTankMappingEntity.java`
- New entity to represent dispenser-tank-nozzle mappings
- Supports multiple fuel types per dispenser
- Includes nozzle number and fuel type specification

### 3. Repository Layer

#### DispenserTankMappingRepository (New)
**File:** `pms_bl/src/main/java/com/pms/repository/DispenserTankMappingRepository.java`
- CRUD operations for dispenser-tank mappings
- Query methods for finding mappings by dispenser/tank
- Support for active status filtering

### 4. DTO Layer

#### DispenserTankMappingDTO (New)
**File:** `pms_bl/src/main/java/com/pms/dto/DispenserTankMappingDTO.java`
- Data transfer object for API responses
- Includes tank details (name, capacity) for display

### 5. Controller Layer

#### DispenserTankMappingController (New)
**File:** `pms_bl/src/main/java/com/pms/controller/DispenserTankMappingController.java`
- REST API for managing dispenser-tank mappings
- Tenant and branch filtering support
- CRUD operations with validation

#### FuelDispenserController (Updated)
**File:** `pms_bl/src/main/java/com/pms/controller/FuelDispenserController.java`
- Added endpoint to get dispenser with tank mappings
- Updated DTO conversion logic

### 6. Service Layer

#### FuelSaleServiceImpl (Updated)
**File:** `pms_bl/src/main/java/com/pms/service/FuelSaleServiceImpl.java`
- Added validation to ensure nozzle's tank is mapped to dispenser
- Backward compatible with existing single-tank dispensers
- Only validates mappings if they exist

### 7. Frontend Changes

#### FuelDispenserForm (Updated)
**File:** `frontend/src/views/fuel/FuelDispenser/FuelDispenserForm.jsx`
- Added dynamic tank mapping configuration
- Support for adding/removing multiple tank connections
- Each mapping includes tank selection, nozzle number, and fuel type
- Backward compatible with existing single tank field (marked as legacy)

#### NozzleForm (Updated)
**File:** `frontend/src/views/fuel/Nozzle/NozzleForm.jsx`
- Tank selection now filtered by dispenser's mapped tanks
- Automatically fetches and filters tanks based on dispenser selection
- Shows warning if no tanks are mapped to selected dispenser
- Falls back to all tanks for backward compatibility

## Key Features

### 1. Multi-Tank Support
- One dispenser can now be connected to multiple tanks
- Each tank connection can specify nozzle number and fuel type
- Real-world scenario: Dispenser with Power Petrol, Diesel, and Normal Petrol nozzles

### 2. Backward Compatibility
- Existing single-tank dispensers continue to work
- Legacy `tank_id` field kept for compatibility
- Migration script transfers existing data to new structure
- Frontend falls back to all tanks if no mappings exist

### 3. Validation
- Nozzle-tank-dispenser relationship validation in sales
- Ensures data integrity
- Prevents invalid configurations

### 4. User Experience
- Dynamic form with add/remove tank mappings
- Clear labeling of legacy vs new fields
- Automatic tank filtering based on dispenser selection
- Error messages for invalid configurations

## Migration Steps

1. **Run Database Migration:**
   ```sql
   mysql -u root -p pms_bl < database/multi_tank_dispenser_mapping.sql
   ```

2. **Update Application:**
   - Deploy updated backend code
   - Deploy updated frontend code

3. **Test Scenarios:**
   - Create new dispenser with multiple tank mappings
   - Edit existing dispenser to add tank mappings
   - Create nozzle with filtered tank selection
   - Process fuel sales with validated mappings

## API Endpoints

### Dispenser Tank Mapping
- `GET /api/dispenser-tank-mapping` - Get all mappings
- `GET /api/dispenser-tank-mapping/dispenser/{id}` - Get mappings by dispenser
- `GET /api/dispenser-tank-mapping/tank/{id}` - Get mappings by tank
- `POST /api/dispenser-tank-mapping` - Create mapping
- `PUT /api/dispenser-tank-mapping/{id}` - Update mapping
- `DELETE /api/dispenser-tank-mapping/{id}` - Delete mapping
- `DELETE /api/dispenser-tank-mapping/dispenser/{id}` - Delete all mappings for dispenser

### Fuel Dispenser
- `GET /api/dispenser/{id}/mappings` - Get dispenser with tank mappings

## Example Usage

### Creating a Multi-Tank Dispenser
```json
{
  "name": "Dispenser-001",
  "location": "Pump 1, Bay A",
  "status": "ACTIVE",
  "tankMappings": [
    {
      "tankId": 1,
      "nozzleNumber": "N-1",
      "fuelType": "Power Petrol"
    },
    {
      "tankId": 2,
      "nozzleNumber": "N-2", 
      "fuelType": "Diesel"
    },
    {
      "tankId": 3,
      "nozzleNumber": "N-3",
      "fuelType": "Normal Petrol"
    }
  ]
}
```

### Creating a Nozzle
```json
{
  "nozzleNumber": "N-1",
  "nozzleName": "Nozzle 1",
  "dispenserId": 1,
  "tankId": 1,
  "fuelType": "Power Petrol"
}
```

## Notes

- The implementation maintains full backward compatibility
- Existing data will be automatically migrated
- The system validates nozzle-tank-dispenser relationships during sales
- Frontend provides intuitive UI for managing complex dispenser configurations
- Performance optimized with proper database indexing