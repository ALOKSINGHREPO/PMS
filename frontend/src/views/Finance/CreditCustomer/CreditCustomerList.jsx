
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  TextField,
  InputAdornment,
} from '@mui/material';

import { DataGrid } from '@mui/x-data-grid';

import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AddIcon from '@mui/icons-material/Add';

import { PMS_BL_URL } from 'Constant';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

export default function CreditCustomerList() {
  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, [selectedBranch]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem('token');

      const tenantId =
        user?.tenantId ??
        user?.tenant?.id ??
        1;

      const branchId =
        selectedBranch?.id ??
        selectedBranch?.branchId ??
        1;

      const res = await fetch(
        `${PMS_BL_URL}/api/credit-customers?tenantId=${tenantId}&branchId=${branchId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.ok) {
        const data = await res.json();

        setCustomers(
          Array.isArray(data) ? data : []
        );
      } else {
        showToast(
          'Failed to fetch credit customers',
          'error'
        );
      }
    } catch (err) {
      console.error(
        'Error fetching credit customers:',
        err
      );

      showToast(
        'Failed to fetch credit customers',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = customers.filter(
    (customer) => {
      const search =
        searchTerm.trim().toLowerCase();

      if (!search) {
        return true;
      }

      return (
        customer.customerName
          ?.toLowerCase()
          .includes(search) ||

        customer.name
          ?.toLowerCase()
          .includes(search) ||

        customer.customerCode
          ?.toLowerCase()
          .includes(search) ||

        customer.code
          ?.toLowerCase()
          .includes(search) ||

        customer.phone
          ?.toLowerCase()
          .includes(search) ||

        customer.mobile
          ?.toLowerCase()
          .includes(search)
      );
    }
  );

  const getCustomerName = (customer) => {
    return (
      customer.customerName ||
      customer.name ||
      '-'
    );
  };

  const getCustomerCode = (customer) => {
    return (
      customer.customerCode ||
      customer.code ||
      '-'
    );
  };

  const getPhone = (customer) => {
    return (
      customer.phone ||
      customer.mobile ||
      '-'
    );
  };

  const getCreditLimit = (customer) => {
    return Number(
      customer.creditLimit ?? 0
    );
  };

  const getOutstanding = (customer) => {
    return Number(
      customer.outstandingAmount ??
      customer.outstanding ??
      customer.balance ??
      0
    );
  };

  const getStatus = (customer) => {
    const outstanding =
      getOutstanding(customer);

    const creditLimit =
      getCreditLimit(customer);

    if (
      creditLimit > 0 &&
      outstanding > creditLimit
    ) {
      return 'LIMIT EXCEEDED';
    }

    if (outstanding > 0) {
      return 'CREDIT DUE';
    }

    return 'CLEAR';
  };

  const columns = [
    {
      field: 'customerName',
      headerName: 'Customer Name',
      width: 220,
      renderCell: (params) => (
        <Typography
          variant="body2"
          fontWeight={600}
        >
          {getCustomerName(params.row)}
        </Typography>
      ),
    },

    {
      field: 'customerCode',
      headerName: 'Customer Code',
      width: 150,
      renderCell: (params) => (
        <Typography variant="body2">
          {getCustomerCode(params.row)}
        </Typography>
      ),
    },

    {
      field: 'phone',
      headerName: 'Phone',
      width: 150,
      renderCell: (params) => (
        <Typography variant="body2">
          {getPhone(params.row)}
        </Typography>
      ),
    },

    {
      field: 'creditLimit',
      headerName: 'Credit Limit (₹)',
      width: 150,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2">
          {getCreditLimit(
            params.row
          ).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </Typography>
      ),
    },

    {
      field: 'outstandingAmount',
      headerName: 'Outstanding (₹)',
      width: 160,
      type: 'number',
      renderCell: (params) => {
        const outstanding =
          getOutstanding(params.row);

        return (
          <Typography
            variant="body2"
            fontWeight={600}
            color={
              outstanding > 0
                ? 'error.main'
                : 'success.main'
            }
          >
            {outstanding.toLocaleString(
              'en-IN',
              {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }
            )}
          </Typography>
        );
      },
    },

    {
      field: 'status',
      headerName: 'Status',
      width: 150,
      sortable: false,
      renderCell: (params) => {
        const status =
          getStatus(params.row);

        return (
          <Chip
            label={status}
            size="small"
            color={
              status === 'LIMIT EXCEEDED'
                ? 'error'
                : status === 'CREDIT DUE'
                ? 'warning'
                : 'success'
            }
          />
        );
      },
    },

    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      sortable: false,
      filterable: false,
      renderCell: (params) => {
        const customerId =
          params.row.customerId ??
          params.row.id;

        return (
          <Tooltip title="View Customer">
            <IconButton
              component={Link}
              to={`/financial/credit-customers/view/${customerId}`}
              size="small"
              color="primary"
            >
              <VisibilityIcon />
            </IconButton>
          </Tooltip>
        );
      },
    },
  ];

  return (
    <>
      <Breadcrumb>
        <Typography
          component="a"
          href="/"
          variant="subtitle2"
          color="inherit"
          className="link-breadcrumb"
        >
          Home
        </Typography>

        <Typography
          variant="subtitle2"
          color="primary"
          className="link-breadcrumb"
        >
          Credit Customers
        </Typography>
      </Breadcrumb>

      <Card>
        <CardContent>

          {/* Header */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: {
                xs: 'flex-start',
                sm: 'center',
              },
              flexDirection: {
                xs: 'column',
                sm: 'row',
              },
              gap: 2,
              mb: 3,
            }}
          >
            <Box>
              <Typography variant="h4">
                Credit Customers
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Manage and view customer
                credit accounts
              </Typography>
            </Box>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              component={Link}
              to="/financial/credit-customers/add"
            >
              Add Credit Customer
            </Button>
          </Box>

          {/* Search */}
          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              placeholder="Search by customer name, code, or phone..."
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(e.target.value)
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          {/* Customer Table */}
          <Box
            sx={{
              height: 500,
              width: '100%',
            }}
          >
            <DataGrid
              rows={filteredCustomers}
              columns={columns}
              loading={loading}
              pageSize={10}
              rowsPerPageOptions={[
                10,
                25,
                50,
              ]}
              disableSelectionOnClick
              getRowId={(row) =>
                row.customerId ??
                row.id
              }
            />
          </Box>

        </CardContent>
      </Card>
    </>
  );
}

