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
const CashRegister = Loadable(lazy(() => import('views/CashRegister')));
const Expenses = Loadable(lazy(() => import('views/Expenses')));
const CreditCustomer = Loadable(lazy(() => import('views/CreditCustomer')));
const CreditTransaction = Loadable(lazy(() => import('views/CreditTransaction')));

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
const FuelPrice = Loadable(lazy(() => import('views/fuel/FuelPrice')));
const FuelDispenser = Loadable(lazy(() => import('views/fuel/FuelDispenser')));
const FuelDispenserForm = Loadable(lazy(() => import('views/fuel/FuelDispenser/FuelDispenserForm')));
const FuelTankForm = Loadable(lazy(() => import('views/fuel/FuelTank/FuelTankForm')));
const FuelPriceForm = Loadable(lazy(() => import('views/fuel/FuelPrice/FuelPriceForm')));

// Reports & Dashboard
const EnhancedDashboard = Loadable(lazy(() => import('views/Dashboard/EnhancedDashboard')));
const DailySalesReport = Loadable(lazy(() => import('views/Reports/DailySalesReport')));

const ProductStockDetails = Loadable(lazy(() => import('views/Stock/ProductStock')));
const CreateProductStock = Loadable(lazy(() => import('views/Stock/ProductStock/ProductStockForm')));
const UpdateProductStock = Loadable(lazy(() => import('views/Stock/ProductStock/UpdateProductStockForm')));
const ViewProductStock = Loadable(lazy(() => import('views/Stock/ProductStock/ViewProductStockForm')));
const FuelStock = Loadable(lazy(() => import('views/Stock/FuelStock')));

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
      { path: '/financial/cash-register', element: <CashRegister /> },
      { path: '/financial/expenses', element: <Expenses /> },
      { path: '/financial/credit-customers', element: <CreditCustomer /> },
      { path: '/financial/credit-transactions', element: <CreditTransaction /> },
      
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
      
      // Dashboard & Reports Routes
      { path: '/dashboard/enhanced', element: <EnhancedDashboard /> },
      { path: '/reports/daily-sales', element: <DailySalesReport /> },
      
      // Lock Screen Demo
      { path: '/lock-screen-demo', element: <LockScreenDemo /> },
      
      // System Properties
      { path: '/system-properties', element: <SystemProperties /> }
    ]
  }
];

export default MainRoutes;
