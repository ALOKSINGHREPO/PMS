import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material';

import { DataGrid } from '@mui/x-data-grid';

import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import RefreshIcon from '@mui/icons-material/Refresh';

import { PMS_BL_URL } from 'Constant';

import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';

import Breadcrumb from 'component/Breadcrumb';


export default function DispenserReconciliationList() {

  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);


  // ============================================================
  // HELPERS
  // ============================================================

  const safeValue = (value) => {

    if (
      value === null ||
      value === undefined ||
      value === ''
    ) {
      return '-';
    }

    if (typeof value === 'object') {

      if (value.name) {
        return value.name;
      }

      if (value.dispenserCode) {
        return value.dispenserCode;
      }

      if (value.nozzleNumber) {
        return value.nozzleNumber;
      }

      if (value.id !== undefined) {
        return String(value.id);
      }

      return '-';
    }

    return String(value);
  };


  const numberValue = (value) => {

    const number = Number(value);

    return Number.isFinite(number)
      ? number
      : 0;
  };


  const formatNumber = (value, decimals = 3) => {

    return numberValue(value).toLocaleString(
      'en-IN',
      {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }
    );

  };


  const formatMoney = (value) => {

    return `₹${numberValue(value).toLocaleString(
      'en-IN',
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    )}`;

  };


  const formatDate = (value) => {

    if (!value) {
      return '-';
    }

    try {

      const date = new Date(value);

      if (isNaN(date.getTime())) {
        return value;
      }

      return date.toLocaleDateString('en-IN');

    } catch (e) {

      return '-';

    }

  };


  // ============================================================
  // STATUS
  // ============================================================

  const renderStatus = (status) => {

    const value =
      String(status || 'RECONCILED')
        .toUpperCase();

    if (value === 'RECONCILED') {

      return (
        <Chip
          label="RECONCILED"
          color="success"
          size="small"
        />
      );

    }

    if (value === 'VARIANCE') {

      return (
        <Chip
          label="VARIANCE"
          color="warning"
          size="small"
        />
      );

    }

    if (value === 'PENDING') {

      return (
        <Chip
          label="PENDING"
          color="info"
          size="small"
        />
      );

    }

    return (
      <Chip
        label={value}
        size="small"
      />
    );

  };


  // ============================================================
  // FETCH
  // ============================================================

  const fetchRecords = async () => {

    try {

      setLoading(true);
      setError(null);

      const tenantId = user?.tenantId;
      const branchId = selectedBranch?.id;

      if (!tenantId) {

        setRecords([]);
        setError('Tenant ID is not available.');
        return;

      }

      if (!branchId) {

        setRecords([]);
        setError('Please select a branch.');
        return;

      }

      const token =
        localStorage.getItem('token');


      const url =`${PMS_BL_URL}/api/dispenser-reconciliation/${tenantId}/${branchId}`;


      console.log(
        'Fetching dispenser reconciliations:',
        url
      );


      const response =
        await fetch(
          url,
          {
            method: 'GET',

            headers: {
              Authorization:
                `Bearer ${token}`,

              'Content-Type':
                'application/json',
            },
          }
        );


      if (!response.ok) {

        const text =
          await response.text();

        throw new Error(
          text ||
          `Failed to load records (${response.status})`
        );

      }


      const data =
        await response.json();


      let list = [];


      if (Array.isArray(data)) {

        list = data;

      } else if (
        data &&
        Array.isArray(data.content)
      ) {

        list = data.content;

      } else if (
        data &&
        Array.isArray(data.data)
      ) {

        list = data.data;

      } else if (data) {

        list = [data];

      }


      const normalized =
        list
          .filter(item => item != null)
          .map((item, index) => {

            const rowId =
              item.id ??
              item.reconciliationId ??
              `dispenser-reconciliation-${index}`;


            return {

              ...item,

              id: rowId,

              dispenserId:
                item.dispenserId ??
                item.dispenser?.id,

              nozzleId:
                item.nozzleId ??
                item.nozzle?.id,

              fuelTypeId:
                item.fuelTypeId ??
                item.fuelType?.id,

              openingMeter:
                item.openingMeter,

              closingMeter:
                item.closingMeter,

              dispenserLitres:
                item.dispenserLitres ??
                (
                  numberValue(item.closingMeter) -
                  numberValue(item.openingMeter)
                ),

              expectedSalesAmount:
                item.expectedSalesAmount,

              cashCollected:
                item.cashCollected,

              upiCollected:
                item.upiCollected,

              cardCollected:
                item.cardCollected,

              creditCollected:
                item.creditCollected,

              totalCollected:
                item.totalCollected ??
                (
                  numberValue(item.cashCollected) +
                  numberValue(item.upiCollected) +
                  numberValue(item.cardCollected) +
                  numberValue(item.creditCollected)
                ),

              differenceAmount:
                item.differenceAmount ??
                (
                  numberValue(item.totalCollected) -
                  numberValue(item.expectedSalesAmount)
                ),

              status:
                item.status ??
                'RECONCILED',

            };

          });


      setRecords(normalized);


    } catch (err) {

      console.error(
        'Error loading dispenser reconciliation:',
        err
      );

      setRecords([]);

      setError(
        err.message ||
        'Failed to load dispenser reconciliations.'
      );

      showToast(
        'Failed to load dispenser reconciliations',
        'error'
      );

    } finally {

      setLoading(false);

    }

  };


  // ============================================================
  // LOAD
  // ============================================================

  useEffect(() => {

    if (
      user?.tenantId &&
      selectedBranch?.id
    ) {

      fetchRecords();

    }

  }, [
    user?.tenantId,
    selectedBranch?.id
  ]);


  // ============================================================
  // COLUMNS
  // ============================================================

  const columns = [

    {
      field: 'reconciliationDate',
      headerName: 'Date',
      minWidth: 120,
      flex: 0.8,

      renderCell: (params) => (

        <Typography variant="body2">

          {formatDate(
            params.row?.reconciliationDate
          )}

        </Typography>

      ),
    },


    {
      field: 'dispenserId',
      headerName: 'Dispenser',
      minWidth: 120,
      flex: 0.8,

      renderCell: (params) => (

        <Typography variant="body2">

          {safeValue(
            params.row?.dispenserName ??
            params.row?.dispenserCode ??
            params.row?.dispenserId
          )}

        </Typography>

      ),
    },


    {
      field: 'nozzleId',
      headerName: 'Nozzle',
      minWidth: 100,
      flex: 0.6,

      renderCell: (params) => (

        <Typography variant="body2">

          {safeValue(
            params.row?.nozzleNumber ??
            params.row?.nozzleId
          )}

        </Typography>

      ),
    },


    {
      field: 'fuelType',
      headerName: 'Fuel Type',
      minWidth: 120,
      flex: 0.8,

      renderCell: (params) => (

        <Typography variant="body2">

          {safeValue(
            params.row?.fuelTypeName ??
            params.row?.fuelType?.name ??
            params.row?.fuelTypeId
          )}

        </Typography>

      ),
    },


    {
      field: 'openingMeter',
      headerName: 'Opening Meter',
      minWidth: 130,
      flex: 0.9,

      renderCell: (params) => (

        <Typography variant="body2">

          {formatNumber(
            params.row?.openingMeter
          )}

        </Typography>

      ),
    },


    {
      field: 'closingMeter',
      headerName: 'Closing Meter',
      minWidth: 130,
      flex: 0.9,

      renderCell: (params) => (

        <Typography variant="body2">

          {formatNumber(
            params.row?.closingMeter
          )}

        </Typography>

      ),
    },


    {
      field: 'dispenserLitres',
      headerName: 'Dispenser Litres',
      minWidth: 140,
      flex: 1,

      renderCell: (params) => (

        <Typography
          variant="body2"
          fontWeight={600}
        >

          {formatNumber(
            params.row?.dispenserLitres
          )}{' '}
          L

        </Typography>

      ),
    },


    {
      field: 'expectedSalesAmount',
      headerName: 'Expected Sales',
      minWidth: 140,
      flex: 1,

      renderCell: (params) => (

        <Typography variant="body2">

          {formatMoney(
            params.row?.expectedSalesAmount
          )}

        </Typography>

      ),
    },


    {
      field: 'totalCollected',
      headerName: 'Collected',
      minWidth: 140,
      flex: 1,

      renderCell: (params) => (

        <Typography variant="body2">

          {formatMoney(
            params.row?.totalCollected
          )}

        </Typography>

      ),
    },


    {
      field: 'differenceAmount',
      headerName: 'Difference',
      minWidth: 130,
      flex: 0.9,

      renderCell: (params) => {

        const value =
          numberValue(
            params.row?.differenceAmount
          );

        return (

          <Typography
            variant="body2"
            fontWeight={600}
            color={
              value === 0
                ? 'success.main'
                : 'warning.main'
            }
          >

            {formatMoney(value)}

          </Typography>

        );

      },
    },


    {
      field: 'status',
      headerName: 'Status',
      minWidth: 120,
      flex: 0.8,

      renderCell: (params) =>
        renderStatus(
          params.row?.status
        ),
    },


    {
      field: 'actions',
      headerName: 'Actions',
      minWidth: 100,
      flex: 0.6,
      sortable: false,
      filterable: false,

      renderCell: (params) => (

        <Tooltip title="View Reconciliation">

          <IconButton
            component={Link}
            to={
              `/fuel/reconciliation/dispenser/` +
              `${params.row?.id}`
            }
            size="small"
          >

            <VisibilityIcon />

          </IconButton>

        </Tooltip>

      ),
    },

  ];


  // ============================================================
  // PAGE
  // ============================================================

  return (

    <>

      <Breadcrumb>

        <Typography
          component={Link}
          to="/"
          variant="subtitle2"
          color="inherit"
        >
          Home
        </Typography>

        <Typography
          variant="subtitle2"
          color="primary"
        >
          Dispenser Reconciliation
        </Typography>

      </Breadcrumb>


      <Card>

        <CardContent>

          {/* HEADER */}

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 3,
              gap: 2,
            }}
          >

            <Box>

              <Typography variant="h4">

                Dispenser Reconciliation

              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >

                Daily dispenser meter and collection
                reconciliation records.

              </Typography>

            </Box>


            <Box
              sx={{
                display: 'flex',
                gap: 1,
              }}
            >

              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={fetchRecords}
                disabled={loading}
              >
                Refresh
              </Button>


              <Button
                variant="contained"
                startIcon={<AddIcon />}
                component={Link}
                to="/fuel/reconciliation/dispenser/create"
              >
                New Reconciliation
              </Button>

            </Box>

          </Box>


          {/* BRANCH */}

          <Box
            sx={{
              mb: 2,
              p: 2,
              bgcolor: 'background.default',
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Selected Branch
            </Typography>

            <Typography
              variant="subtitle1"
              fontWeight={600}
            >

              {selectedBranch?.branchName ||
                selectedBranch?.name ||
                '-'}

            </Typography>

          </Box>


          {/* ERROR */}

          {error && (

            <Alert
              severity="error"
              sx={{ mb: 2 }}
            >
              {error}
            </Alert>

          )}


          {/* GRID */}

          <Box
            sx={{
              width: '100%',
              minHeight: 450,
            }}
          >

            <DataGrid

              rows={records}

              columns={columns}

              loading={loading}

              getRowId={(row) => row.id}

              autoHeight

              disableRowSelectionOnClick

              pagination

              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 10,
                    page: 0,
                  },
                },
              }}

              pageSizeOptions={[
                10,
                25,
                50,
              ]}

              sx={{

                '& .MuiDataGrid-columnHeaders': {
                  backgroundColor:
                    'background.default',
                  fontWeight: 600,
                },

                '& .MuiDataGrid-cell': {
                  display: 'flex',
                  alignItems: 'center',
                },

                '& .MuiDataGrid-row:hover': {
                  backgroundColor:
                    'action.hover',
                },

              }}

            />

          </Box>

        </CardContent>

      </Card>

    </>

  );

}