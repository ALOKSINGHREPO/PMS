import React, { lazy } from 'react';

// project import
import MainLayout from 'layout/MainLayout';
import Loadable from 'component/Loadable';
import ProtectedRoute from '../components/ProtectedRoute';

const DashboardDefault = Loadable(lazy(() => import('views/Dashboard/Default')));
const UtilsTypography = Loadable(lazy(() => import('views/Utils/Typography')));
const SamplePage = Loadable(lazy(() => import('views/SamplePage')));
const SaleReport = Loadable(lazy(() => import('views/Reports/SaleReport')));

// Authentication
const Login = Loadable(lazy(() => import('views/Login')));

// Staff nevigate
const StaffDetails = Loadable(lazy(() => import('views/Staff')));
const CreateStaff = Loadable(lazy(() => import('views/Staff/CreateStaff')));
const UpdateStaff = Loadable(lazy(() => import('views/Staff/UpdateStaff')));
const ViewStaff = Loadable(lazy(() => import('views/Staff/ViewStaff')));

// Company nevigate 
const CompanyDetails = Loadable(lazy(() => import('views/Company')));
const CreateCompany = Loadable(lazy(() => import('views/Company/CreateCompany')));
const UpdateCompany = Loadable(lazy(() => import('views/Company/UpdateCompany')));
const ViewCompany = Loadable(lazy(() => import('views/Company/ViewCompany')));

// Branch nevigate 
const BranchDetails = Loadable(lazy(() => import('views/Branch')));
const CreateBranch = Loadable(lazy(() => import('views/Branch/CreateBranch')));
const UpdateBranch = Loadable(lazy(() => import('views/Branch/UpdateBranch')));
const ViewBranch = Loadable(lazy(() => import('views/Branch/ViewBranch')));

const ProductSale = Loadable(lazy(() => import('views/Sale/ProductSale/ProductSaleForm')));
const FuelSale = Loadable(lazy(() => import('views/Sale/FuelSale/FuelSaleForm')));

// Financial Management 
const CreditCustomerList = Loadable(lazy(() => import('views/Finance/CreditCustomer/CreditCustomerList')));
const CreditCustomerForm = Loadable(lazy(() => import('views/Finance/CreditCustomer/CreditCustomerForm')));
const CreditCustomerDetails = Loadable(lazy(() => import('views/Finance/CreditCustomer/CreditCustomerDetails')));

// System
const AuditLog = Loadable(lazy(() => import('views/AuditLog')));
const SystemSettings = Loadable(lazy(() => import('views/SystemSettings')));

// User Management
const UserList = Loadable(lazy(() => import('views/Settings/User')));
const CreateUser = Loadable(lazy(() => import('views/Settings/User/CreateUser')));
const UpdateUser = Loadable(lazy(() => import('views/Settings/User/UpdateUser')));

// Team Management
const TeamList = Loadable(lazy(() => import('views/Settings/Team/TeamDetailsView.jsx')));
const CreateTeam = Loadable(lazy(() => import('views/Settings/Team/CreateTeam.jsx')));
const UpdateTeam = Loadable(lazy(() => import('views/Settings/Team/UpdateTeam.jsx')));

// Position Management
const PositionList = Loadable(lazy(() => import('views/Settings/Position/PositionDetailsView.jsx')));
const CreatePosition = Loadable(lazy(() => import('views/Settings/Position/CreatePosition.jsx')));
const UpdatePosition = Loadable(lazy(() => import('views/Settings/Position/UpdatePosition.jsx')));

// Role Management
const RoleList = Loadable(lazy(() => import('views/Settings/Role')));
const CreateRole = Loadable(lazy(() => import('views/Settings/Role/CreateRole')));
const UpdateRole = Loadable(lazy(() => import('views/Settings/Role/UpdateRole')));

// Permission Management
const PermissionList = Loadable(lazy(() => import('views/Settings/Permission')));
const CreatePermission = Loadable(lazy(() => import('views/Settings/Permission/CreatePermission')));
const UpdatePermission = Loadable(lazy(() => import('views/Settings/Permission/UpdatePermission')));

// Menu Permissions
const MenuPermissions = Loadable(lazy(() => import('views/Settings/MenuPermissions')));

// Lock Screen Demo
const LockScreenDemo = Loadable(lazy(() => import('views/LockScreenDemo')));

// System Properties
const SystemProperties = Loadable(lazy(() => import('views/SystemProperties')));

// Fuel Management
const FuelTank = Loadable(lazy(() => import('views/fuel/FuelTank')));
const FuelPrice = Loadable(lazy(() => import('views/fuel/FuelPrice/FuelPriceList')));
const FuelDispenser = Loadable(lazy(() => import('views/fuel/FuelDispenser/FuelDispenserList')));
const FuelDispenserForm = Loadable(lazy(() => import('views/fuel/FuelDispenser/FuelDispenserForm')));
const DispenserTankMappingList = Loadable(lazy(() => import('views/fuel/DispenserTankMapping/DispenserTankMappingList')));
const DispenserTankMappingForm = Loadable(lazy(() => import('views/fuel/DispenserTankMapping/DispenserTankMappingForm')));
const FuelTankForm = Loadable(lazy(() => import('views/fuel/FuelTank/FuelTankForm')));
const FuelPriceForm = Loadable(lazy(() => import('views/fuel/FuelPrice/FuelPriceForm')));
const TankMonitoringDashboard = Loadable(lazy(() => import('views/fuel/TankMonitoring/TankMonitoringDashboard')));
const TankTransactionForm = Loadable(lazy(() => import('views/fuel/TankTransaction/TankTransactionForm')));
const TankTransactionList = Loadable(lazy(() => import('views/fuel/TankTransaction/TankTransactionList')));
const NozzleList = Loadable(lazy(() => import('views/fuel/Nozzle/NozzleList')));
const NozzleForm = Loadable(lazy(() => import('views/fuel/Nozzle/NozzleForm')));
const NozzleStaffAssignment = Loadable(lazy(() => import('views/fuel/Nozzle/NozzleStaffAssignment')));



// Reports & Dashboard
const EnhancedDashboard = Loadable(lazy(() => import('views/Dashboard/EnhancedDashboard')));
const DailySalesReport = Loadable(lazy(() => import('views/Reports/DailySalesReport')));
const TankLevelReport = Loadable(lazy(() => import('views/Reports/TankLevelReport')));
const FuelDispenserReport = Loadable(lazy(() => import('views/Reports/FuelDispenserReport')));

// Sale Management
const FuelSaleList = Loadable(lazy(() => import('views/Sale/FuelSale/FuelSaleList')));

// Product Management
const ProductList = Loadable(lazy(() => import('views/Product/ProductList')));
const ProductForm = Loadable(lazy(() => import('views/Product/ProductForm')));

// Stock Management
const ProductStockDetails = Loadable(lazy(() => import('views/Stock/ProductStock')));
const CreateProductStock = Loadable(lazy(() => import('views/Stock/ProductStock/ProductStockForm')));
const UpdateProductStock = Loadable(lazy(() => import('views/Stock/ProductStock/UpdateProductStockForm')));
const ViewProductStock = Loadable(lazy(() => import('views/Stock/ProductStock/ViewProductStockForm')));
const ProductStockList = Loadable(lazy(() => import('views/Stock/ProductStock/ProductStockList')));
const FuelStock = Loadable(lazy(() => import('views/Stock/FuelStock')));

// fuel operation
const FuelShiftList = Loadable(lazy(() => import('views/fuel/FuelShift/FuelShiftList')));
const FuelShiftForm = Loadable(lazy(() => import('views/fuel/FuelShift/FuelShiftForm')));
const FuelShiftCloseForm = Loadable(lazy(() => import('views/fuel/FuelShift/FuelShiftCloseForm')));

// reconciliation Routes
const DispenserReconciliationList = Loadable(lazy(() => import('views/fuel/Reconciliation/DispenserReconciliationList')));
const DispenserReconciliationCreate = Loadable(lazy(() => import('views/fuel/Reconciliation/DispenserReconciliationCreate')));
const TankReconciliationCreate = Loadable(lazy(() => import('views/fuel/Reconciliation/TankReconciliationCreate')));
const TankReconciliationList = Loadable(lazy(() => import('views/fuel/Reconciliation/TankReconciliationList')));


// ==============================|| MAIN ROUTES ||============================== //

const MainRoutes = [
  // Public routes (no authentication required)
  {
    path: '/login',
    element: <Login />
  },
  
  // Protected routes (authentication required)
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {path: '/', element: <EnhancedDashboard />},
      { path: '/dashboard', element: <EnhancedDashboard />},
      { path: '/dashboard/default', element: <EnhancedDashboard />},
      { path: '/dashboard/enhanced', element: <EnhancedDashboard />},
      { path: '/utils/util-typography', element: <UtilsTypography /> },
      { path: '/sample-page', element: <SamplePage /> },
      { path: '/reports/sale-report', element: <SaleReport /> },
      { path: '/staff/staff-details', element: <StaffDetails /> },
      { path: "/staff/create", element: <CreateStaff /> },
      { path: "/staff/update/:id", element: <UpdateStaff /> },
      { path: "/staff/view/:id", element: <ViewStaff /> },
      { path: '/company', element: <CompanyDetails /> },
      { path: '/company/company-details', element: <CompanyDetails /> },
      { path: '/company/create', element: <CreateCompany /> },
      { path: '/company/update/:id', element: <UpdateCompany /> },
      { path: '/company/view/:id', element: <ViewCompany /> },
      { path: '/branch/branch-details', element: <BranchDetails /> },
      { path: '/branch/create', element: <CreateBranch /> },
      { path: '/branch/update/:id', element: <UpdateBranch /> },
      { path: '/branch/view/:id', element: <ViewBranch /> },
      { path: '/sale/product/product-sale', element: <ProductSale /> },
      { path: '/sale/fuel/fuel-sale', element: <FuelSale /> },
      { path: '/stock/product/product-stock', element: <ProductStockDetails /> },
      { path: '/stock/product/create', element: <CreateProductStock /> },
      { path: '/stock/product/update/:id', element: <UpdateProductStock /> },
      { path: '/stock/product/view/:id', element: <ViewProductStock /> },
      { path: '/stock/fuel/fuel-stock', element: <FuelStock /> },
      
      // Financial Management Routes
      //{ path: '/financial/cash-register', element: <CashRegister /> },
      //{ path: '/financial/expenses', element: <Expenses /> }, 
      { path: '/financial/credit-customers', element: <CreditCustomerList /> }, 
      { path: '/financial/credit-customers/add', element: <CreditCustomerForm /> }, 
      { path: '/financial/credit-customers/view/:id', element: <CreditCustomerDetails /> }, 
      //{ path: '/financial/credit-transactions', element: <CreditTransaction /> },
      
      // System Routes
      { path: '/system/audit-log', element: <AuditLog /> },
      { path: '/system/settings', element: <SystemSettings /> },

      // User Management Routes
      { path: '/settings/user', element: <UserList /> },
      { path: '/settings/user/create', element: <CreateUser /> },
      { path: '/settings/user/edit/:id', element: <UpdateUser /> },

      // Team Management Routes
      { path: '/settings/team', element: <TeamList /> },
      { path: '/settings/team/create', element: <CreateTeam /> },
      { path: '/settings/team/edit/:id', element: <UpdateTeam /> },

      // Position Management Routes
      { path: '/settings/position', element: <PositionList /> },
      { path: '/settings/position/create', element: <CreatePosition /> },
      { path: '/settings/position/edit/:id', element: <UpdatePosition /> },

      // Role Management Routes
      { path: '/settings/role', element: <RoleList /> },
      { path: '/settings/role/create', element: <CreateRole /> },
      { path: '/settings/role/edit/:id', element: <UpdateRole /> },

      // Permission Management Routes
      { path: '/settings/permission', element: <PermissionList /> },
      { path: '/settings/permission/create', element: <CreatePermission /> },
      { path: '/settings/permission/edit/:id', element: <UpdatePermission /> },

      // Menu Permissions Routes
      { path: '/settings/menu-permissions', element: <MenuPermissions /> },

      // Fuel Management Routes
      { path: '/fuel/tanks', element: <FuelTank /> },
      { path: '/fuel/tanks/create', element: <FuelTankForm /> },
      { path: '/fuel/tanks/edit/:id', element: <FuelTankForm /> },
      { path: '/fuel/prices', element: <FuelPrice /> },
      { path: '/fuel/prices/create', element: <FuelPriceForm /> },
      { path: '/fuel/prices/edit/:id', element: <FuelPriceForm /> },
      { path: '/fuel/dispenser', element: <FuelDispenser /> },
      { path: '/fuel/dispenser/create', element: <FuelDispenserForm /> },
      { path: '/fuel/dispenser/edit/:id', element: <FuelDispenserForm /> },
      { path: '/fuel/dispenser-tank-mapping', element: <DispenserTankMappingList /> },
      { path: '/fuel/dispenser-tank-mapping/create', element: <DispenserTankMappingForm /> },
      { path: '/fuel/dispenser-tank-mapping/edit/:id', element: <DispenserTankMappingForm /> },
      { path: '/fuel/nozzles', element: <NozzleList /> },
      { path: '/fuel/nozzles/create', element: <NozzleForm /> },
      { path: '/fuel/nozzles/edit/:id', element: <NozzleForm /> },
      { path: '/fuel/nozzles/staff-assignment', element: <NozzleStaffAssignment /> },
      { path: '/fuel/nozzle-staff-assignment', element: <NozzleStaffAssignment /> },
      { path: '/fuel/tank-monitoring', element: <TankMonitoringDashboard /> },
      { path: '/fuel/tank-transaction/create', element: <TankTransactionForm /> },
      { path: '/fuel/tank-transaction/list', element: <TankTransactionList /> },
  
     
       
      // Fuel Operation  Routes
      { path: '/fuel/shift/list', element: <FuelShiftList /> },
      { path: '/fuel/shift/create', element: <FuelShiftForm /> },
      { path: '/fuel/shift/close/:id', element: <FuelShiftCloseForm /> },
        

      // reconciliation Routes
      { path: '/fuel/reconciliation/dispenser', element: <DispenserReconciliationList /> },
      { path: '/fuel/reconciliation/dispenser/create', element: <DispenserReconciliationCreate /> },
      { path: '/fuel/reconciliation/tank', element: <TankReconciliationList /> },
      { path: '/fuel/reconciliation/tank/create', element: < TankReconciliationCreate/> },


      
      // Product Management Routes
      { path: '/product/list', element: <ProductList /> },
      { path: '/product/create', element: <ProductForm /> },
      { path: '/product/edit/:id', element: <ProductForm /> },
      
      // Stock Management Routes
      { path: '/stock/product-stock', element: <ProductStockList /> },
      { path: '/stock/product-stock/add', element: <CreateProductStock /> },
      { path: '/stock/product-stock/edit/:id', element: <UpdateProductStock /> },
      { path: '/stock/product-stock/view/:id', element: <ViewProductStock /> },
      { path: '/stock/fuel-stock', element: <FuelStock /> },
      
      // Dashboard & Reports Routes
      { path: '/dashboard/enhanced', element: <EnhancedDashboard /> },
      { path: '/reports/daily-sales', element: <DailySalesReport /> },
      { path: '/reports/sale-report', element: <DailySalesReport /> },
      { path: '/reports/stock-report', element: <FuelStock /> },
      { path: '/reports/tank-level', element: <TankLevelReport /> },
      { path: '/reports/dispenser-usage', element: <FuelDispenserReport /> },
      
      // Sale Management Routes
      { path: '/sale/fuel/fuel-sale', element: <FuelSale /> },
      { path: '/sale/fuel/fuel-sale-list', element: <FuelSaleList /> },
      
      // Lock Screen Demo
      { path: '/lock-screen-demo', element: <LockScreenDemo /> },
      
      // System Properties
      { path: '/system-properties', element: <SystemProperties /> }
    ]
  }
];

export default MainRoutes;
