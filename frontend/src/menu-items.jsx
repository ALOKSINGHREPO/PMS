// assets
import NavigationOutlinedIcon from '@mui/icons-material/NavigationOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import AppsOutlinedIcon from '@mui/icons-material/AppsOutlined';
import ContactSupportOutlinedIcon from '@mui/icons-material/ContactSupportOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import ChromeReaderModeOutlinedIcon from '@mui/icons-material/ChromeReaderModeOutlined';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import LocalGasStationOutlinedIcon from '@mui/icons-material/LocalGasStationOutlined';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import ReceiptOutlinedIcon from '@mui/icons-material/ReceiptOutlined';
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined';
import PaymentOutlinedIcon from '@mui/icons-material/PaymentOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import InventoryOutlinedIcon from '@mui/icons-material/InventoryOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';

const icons = {
  NavigationOutlinedIcon: NavigationOutlinedIcon,
  HomeOutlinedIcon: HomeOutlinedIcon,
  ChromeReaderModeOutlinedIcon: ChromeReaderModeOutlinedIcon,
  HelpOutlineOutlinedIcon: HelpOutlineOutlinedIcon,
  SecurityOutlinedIcon: SecurityOutlinedIcon,
  AccountTreeOutlinedIcon: AccountTreeOutlinedIcon,
  BlockOutlinedIcon: BlockOutlinedIcon,
  AppsOutlinedIcon: AppsOutlinedIcon,
  ContactSupportOutlinedIcon: ContactSupportOutlinedIcon,
  LocalGasStationOutlinedIcon: LocalGasStationOutlinedIcon,
  InventoryOutlinedIcon: InventoryOutlinedIcon,
  CategoryOutlinedIcon: CategoryOutlinedIcon,
  BusinessOutlinedIcon: BusinessOutlinedIcon,
  ShoppingCartOutlinedIcon: ShoppingCartOutlinedIcon,
  AccountBalanceWalletOutlinedIcon: AccountBalanceWalletOutlinedIcon,
  ReceiptOutlinedIcon: ReceiptOutlinedIcon,
  PeopleOutlinedIcon: PeopleOutlinedIcon,
  PaymentOutlinedIcon: PaymentOutlinedIcon,
  HistoryOutlinedIcon: HistoryOutlinedIcon,
  SettingsOutlinedIcon: SettingsOutlinedIcon
};

export { icons };

// ==============================|| MENU ITEMS ||============================== //

// eslint-disable-next-line
export default {
  items: [
    {
      id: 'navigation',
      title: 'Materially',
      caption: 'Dashboard',
      type: 'group',
      icon: icons['NavigationOutlinedIcon'],
      children: [
        {
          id: 'dashboard',
          title: 'Dashboard',
          type: 'item',
          icon: icons['HomeOutlinedIcon'],
          url: '/dashboard/default'
        }
      ]
    },
    {
      id: 'pages',
      title: 'Pages',
      caption: 'Prebuild Pages',
      type: 'group',
      icon: icons['NavigationOutlinedIcon'],
      children: [
        {
          id: 'sample-page',
          title: 'Sample Page',
          type: 'item',
          url: '/sample-page',
          icon: icons['ChromeReaderModeOutlinedIcon']
        },
        {
          id: 'auth',
          title: 'Authentication',
          type: 'collapse',
          icon: icons['SecurityOutlinedIcon'],
          children: [
            {
              id: 'login-1',
              title: 'Login',
              type: 'item',
              url: '/application/login',
              target: true
            },
            {
              id: 'register',
              title: 'Register',
              type: 'item',
              url: '/application/register',
              target: true
            }
          ]
        }
      ]
    },
    {
      id: 'sales',
      title: 'Sales',
      caption: 'Sales Management',
      type: 'group',
      icon: icons['ShoppingCartOutlinedIcon'],
      children: [
        {
          id: 'fuel-sale',
          title: 'Fuel Sale',
          type: 'item',
          icon: icons['LocalGasStationOutlinedIcon'],
          url: '/sale/fuel/fuel-sale'
        },
        {
          id: 'product-sale',
          title: 'Product Sale',
          type: 'item',
          icon: icons['ShoppingCartOutlinedIcon'],
          url: '/sale/product/product-sale'
        }
      ]
    },
    {
      id: 'financial',
      title: 'Financial',
      caption: 'Financial Management',
      type: 'group',
      icon: icons['AccountBalanceWalletOutlinedIcon'],
      children: [
        {
          id: 'cash-register',
          title: 'Cash Register',
          type: 'item',
          icon: icons['AccountBalanceWalletOutlinedIcon'],
          url: '/financial/cash-register'
        },
        {
          id: 'expenses',
          title: 'Expenses',
          type: 'item',
          icon: icons['ReceiptOutlinedIcon'],
          url: '/financial/expenses'
        },
        {
          id: 'credit-customers',
          title: 'Credit Customers',
          type: 'item',
          icon: icons['PeopleOutlinedIcon'],
          url: '/financial/credit-customers'
        },
        {
          id: 'credit-transactions',
          title: 'Credit Transactions',
          type: 'item',
          icon: icons['PaymentOutlinedIcon'],
          url: '/financial/credit-transactions'
        }
      ]
    },
    {
      id: 'fuel-management',
      title: 'Fuel Management',
      caption: 'Fuel Operations',
      type: 'group',
      icon: icons['LocalGasStationOutlinedIcon'],
      children: [
        {
          id: 'fuel-tanks',
          title: 'Fuel Tanks',
          type: 'item',
          icon: icons['LocalGasStationOutlinedIcon'],
          url: '/fuel/tanks'
        },
        {
          id: 'fuel-dispensers',
          title: 'Fuel Dispensers',
          type: 'item',
          icon: icons['LocalGasStationOutlinedIcon'],
          url: '/fuel/dispenser'
        },
        {
          id: 'dispenser-tank-mapping',
          title: 'Dispenser Tank Mapping',
          type: 'item',
          icon: icons['LocalGasStationOutlinedIcon'],
          url: '/fuel/dispenser-tank-mapping'
        },
        {
          id: 'fuel-prices',
          title: 'Fuel Prices',
          type: 'item',
          icon: icons['ReceiptOutlinedIcon'],
          url: '/fuel/prices'
        }
      ]
    },
    {
      id: 'reports',
      title: 'Reports',
      caption: 'Analytics & Reports',
      type: 'group',
      icon: icons['ChromeReaderModeOutlinedIcon'],
      children: [
        {
          id: 'enhanced-dashboard',
          title: 'Enhanced Dashboard',
          type: 'item',
          icon: icons['HomeOutlinedIcon'],
          url: '/dashboard/enhanced'
        },
        {
          id: 'daily-sales-report',
          title: 'Daily Sales Report',
          type: 'item',
          icon: icons['ChromeReaderModeOutlinedIcon'],
          url: '/reports/daily-sales'
        }
      ]
    },
    {
      id: 'settings',
      title: 'Settings',
      caption: 'Organization Settings',
      type: 'group',
      icon: icons['SettingsOutlinedIcon'],
      children: [
        {
          id: 'tenant',
          title: 'Tenant',
          type: 'item',
          icon: icons['BusinessOutlinedIcon'],
          url: '/settings/tenant'
        },
        {
          id: 'branch',
          title: 'Branch',
          type: 'item',
          icon: icons['BusinessOutlinedIcon'],
          url: '/settings/branch'
        },
        {
          id: 'user',
          title: 'User',
          type: 'item',
          icon: icons['PeopleOutlinedIcon'],
          url: '/settings/user'
        },
        {
          id: 'staff',
          title: 'Staff',
          type: 'item',
          icon: icons['PeopleOutlinedIcon'],
          url: '/staff'
        },
        {
          id: 'team',
          title: 'Team',
          type: 'item',
          icon: icons['AccountTreeOutlinedIcon'],
          url: '/settings/team'
        },
        {
          id: 'position',
          title: 'Position',
          type: 'item',
          icon: icons['CategoryOutlinedIcon'],
          url: '/settings/position'
        },
        {
          id: 'role',
          title: 'Role',
          type: 'item',
          icon: icons['SecurityOutlinedIcon'],
          url: '/settings/role'
        },
        {
          id: 'permission',
          title: 'Permission',
          type: 'item',
          icon: icons['SecurityOutlinedIcon'],
          url: '/settings/permission'
        },
        {
          id: 'menu-permissions',
          title: 'Menu Permissions',
          type: 'item',
          icon: icons['SecurityOutlinedIcon'],
          url: '/settings/menu-permissions'
        }
      ]
    },
    {
      id: 'system',
      title: 'System',
      caption: 'System Management',
      type: 'group',
      icon: icons['SettingsOutlinedIcon'],
      children: [
        {
          id: 'audit-log',
          title: 'Audit Log',
          type: 'item',
          icon: icons['HistoryOutlinedIcon'],
          url: '/system/audit-log'
        },
        {
          id: 'system-settings',
          title: 'System Settings',
          type: 'item',
          icon: icons['SettingsOutlinedIcon'],
          url: '/system/settings'
        }
      ]
    },
    {
      id: 'utils',
      title: 'Utils',
      type: 'group',
      icon: icons['AccountTreeOutlinedIcon'],
      children: [
        {
          id: 'util-icons',
          title: 'Icons',
          type: 'item',
          url: 'https://mui.com/material-ui/material-icons/',
          icon: icons['AppsOutlinedIcon'],
          external: true,
          target: true
        },
        {
          id: 'util-typography',
          title: 'Typography',
          type: 'item',
          url: '/utils/util-typography',
          icon: icons['FormatColorTextOutlinedIcon']
        }
      ]
    },
    {
      id: 'support',
      title: 'Support',
      type: 'group',
      icon: icons['ContactSupportOutlinedIcon'],
      children: [
        {
          id: 'disabled-menu',
          title: 'Disabled Menu',
          type: 'item',
          url: '#',
          icon: icons['BlockOutlinedIcon'],
          disabled: true
        },
        {
          id: 'documentation',
          title: 'Documentation',
          type: 'item',
          url: 'https://codedthemes.gitbook.io/materially-react-material-documentation/',
          icon: icons['HelpOutlineOutlinedIcon'],
          external: true,
          target: true
        }
      ]
    }
  ]
};
