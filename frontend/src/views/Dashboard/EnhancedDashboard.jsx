import React, { useState, useEffect } from "react";
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  Alert,
  CircularProgress,
  Button,
  Chip,
  Avatar,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import { useAuth } from '../../contexts/AuthContext.jsx';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import PeopleIcon from '@mui/icons-material/People';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import RefreshIcon from '@mui/icons-material/Refresh';
import PersonIcon from '@mui/icons-material/Person';
import BusinessIcon from '@mui/icons-material/Business';
import ReactApexChart from 'react-apexcharts';

const StatCard = ({ title, value, icon, color, subtitle }) => (
  <Card>
    <CardContent>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography color="textSecondary" gutterBottom variant="body2">
            {title}
          </Typography>
          <Typography variant="h4" component="div" color={color}>
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="textSecondary">
              {subtitle}
            </Typography>
          )}
        </Box>
        <Box sx={{ color: color, fontSize: 48 }}>
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const PieChartCard = ({ title, data }) => {
  const chartOptions = {
    chart: {
      type: 'pie',
      fontFamily: 'inherit',
    },
    labels: Object.keys(data),
    colors: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'],
    legend: {
      position: 'bottom',
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 200,
          },
          legend: {
            position: 'bottom',
          },
        },
      },
    ],
  };

  const series = Object.values(data).map(value => parseFloat(value) || 0);

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {title}
        </Typography>
        {series.some(v => v > 0) ? (
          <ReactApexChart
            options={chartOptions}
            series={series}
            type="pie"
            height={300}
          />
        ) : (
          <Box display="flex" justifyContent="center" alignItems="center" height={300}>
            <Typography color="textSecondary">No data available</Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

const BarChartCard = ({ title, data }) => {
  const chartOptions = {
    chart: {
      type: 'bar',
      fontFamily: 'inherit',
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      bar: {
        borderRadius: 4,
        columnWidth: '50%',
      },
    },
    dataLabels: {
      enabled: false,
    },
    xaxis: {
      categories: Object.keys(data),
    },
    colors: ['#3B82F6'],
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 200,
          },
        },
      },
    ],
  };

  const series = [{
    name: 'Amount',
    data: Object.values(data).map(value => parseFloat(value) || 0),
  }];

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {title}
        </Typography>
        {series[0].data.some(v => v > 0) ? (
          <ReactApexChart
            options={chartOptions}
            series={series}
            type="bar"
            height={300}
          />
        ) : (
          <Box display="flex" justifyContent="center" alignItems="center" height={300}>
            <Typography color="textSecondary">No data available</Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

const EnhancedDashboard = () => {
  const { user, selectedBranch, branches } = useAuth();
  const [kpis, setKpis] = useState({
    todayTotalSales: 0,
    todayFuelSales: 0,
    todayProductSales: 0,
    todayCashSales: 0,
    totalFuelDispensed: 0,
    activeTanks: 0,
    lowStockTanks: 0,
    totalCreditCustomers: 0,
    totalOutstanding: 0,
    pendingPayments: 0,
    activeStaff: 0,
    todayExpenses: 0,
    pendingExpenseApprovals: 0,
    cashInHand: 0,
    registerStatus: 'CLOSED',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const getBranchName = () => {
    if (selectedBranch?.branchName) return selectedBranch.branchName;
    const matchedBranch = branches?.find(b => b.id === user?.branchId);
    return matchedBranch?.branchName || user?.branchName || user?.branchId || 'N/A';
  };

  useEffect(() => {
    fetchDashboardKPIs();
  }, [user]);

  const fetchDashboardKPIs = async (isRefresh = false) => {
    if (!user) return;
    
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const token = localStorage.getItem('token');
      const today = new Date().toISOString().split('T')[0];
      const branchId = user.branchId || 1;
      const role = user.role || 'ATTENDANT';
      
      const response = await fetch(
        `${PMS_BL_URL}/api/reports/dashboard-kpis?branchId=${branchId}&date=${today}&role=${role}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch dashboard data');
      }

      const data = await response.json();
      setKpis(data);
    } catch (err) {
      console.error("Error fetching KPIs:", err);
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchDashboardKPIs(true);
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Dashboard
        </Typography>
        <Button
          variant="outlined"
          startIcon={refreshing ? <CircularProgress size={20} /> : <RefreshIcon />}
          onClick={handleRefresh}
          disabled={refreshing || loading}
        >
          Refresh
        </Button>
      </Box>

      {/* User Info Card */}
      {user && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={2}>
              <Avatar sx={{ bgcolor: 'primary.main' }}>
                <PersonIcon />
              </Avatar>
              <Box flexGrow={1}>
                <Typography variant="h6">
                  {user.username || 'User'}
                </Typography>
                <Box display="flex" gap={1} mt={1}>
                  <Chip 
                    icon={<BusinessIcon />} 
                    label={`Branch: ${getBranchName()}`} 
                    size="small" 
                    variant="outlined"
                  />
                  <Chip 
                    label={`Role: ${user.role || 'N/A'}`} 
                    size="small" 
                    color="primary"
                    variant="outlined"
                  />
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" py={8}>
          <CircularProgress />
        </Box>
      ) : (
        <>
        <Grid container spacing={3}>
        {/* Sales Stats */}
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Today's Total Sales"
            value={`₹${kpis.todayTotalSales?.toFixed(2) || '0.00'}`}
            icon={<TrendingUpIcon />}
            color="primary.main"
            subtitle="All sales combined"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Fuel Sales"
            value={`₹${kpis.todayFuelSales?.toFixed(2) || '0.00'}`}
            icon={<LocalGasStationIcon />}
            color="success.main"
            subtitle={`${kpis.totalFuelDispensed || 0} L dispensed`}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Product Sales"
            value={`₹${kpis.todayProductSales?.toFixed(2) || '0.00'}`}
            icon={<TrendingUpIcon />}
            color="info.main"
            subtitle="Non-fuel items"
          />
        </Grid>

        {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Cash in Hand"
              value={`₹${kpis.cashInHand?.toFixed(2) || '0.00'}`}
              icon={<AccountBalanceWalletIcon />}
              color="warning.main"
              subtitle={`Register: ${kpis.registerStatus}`}
            />
          </Grid>
        )}

        {/* Fuel Tank Status */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Fuel Tank Status
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography color="textSecondary">Active Tanks</Typography>
                  <Typography variant="h4">{kpis.activeTanks || 0}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography color="textSecondary">Low Stock Alerts</Typography>
                  <Typography variant="h4" color="error.main">
                    {kpis.lowStockTanks || 0}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Credit Customers - ADMIN and MANAGER only */}
        {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Credit Customers
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography color="textSecondary">Total Customers</Typography>
                    <Typography variant="h4">{kpis.totalCreditCustomers || 0}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography color="textSecondary">Outstanding</Typography>
                    <Typography variant="h4" color="warning.main">
                      ₹{kpis.totalOutstanding?.toFixed(2) || '0.00'}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Staff & Operations - ADMIN and MANAGER only */}
        {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Staff & Operations
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography color="textSecondary">Active Staff</Typography>
                    <Typography variant="h4">{kpis.activeStaff || 0}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography color="textSecondary">Today's Expenses</Typography>
                    <Typography variant="h4" color="error.main">
                      ₹{kpis.todayExpenses?.toFixed(2) || '0.00'}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Pending Approvals - ADMIN and MANAGER only */}
        {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Pending Approvals
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography color="textSecondary">Expense Approvals</Typography>
                    <Typography variant="h4" color="warning.main">
                      {kpis.pendingExpenseApprovals || 0}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography color="textSecondary">Pending Payments</Typography>
                    <Typography variant="h4" color="info.main">
                      {kpis.pendingPayments || 0}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={4}>
          <PieChartCard
            title="Sales Breakdown"
            data={kpis.salesBreakdown || {}}
          />
        </Grid>

        {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
          <Grid item xs={12} md={4}>
            <BarChartCard
              title="Payment Methods"
              data={kpis.paymentMethodDistribution || {}}
            />
          </Grid>
        )}

        {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
          <Grid item xs={12} md={4}>
            <PieChartCard
              title="Expense Categories"
              data={kpis.expenseCategories || {}}
            />
          </Grid>
        )}
      </Grid>
      </>
      )}
    </Box>
  );
};

export default EnhancedDashboard;
