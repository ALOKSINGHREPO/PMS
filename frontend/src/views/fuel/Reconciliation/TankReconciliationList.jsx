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


export default function TankReconciliationList() {

  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();

  const [records, setRecords] = useState([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState(null);


  // ============================================================
  // HELPERS
  // ============================================================

  const numberValue = (value) => {

    const number = Number(value);

    return Number.isFinite(number)
      ? number
      : 0;

  };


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

      if (value.tankName) {
        return value.tankName;
      }

      if (value.tankNumber) {
        return value.tankNumber;
      }

      if (value.id !== undefined) {
        return String(value.id);
      }

      return '-';

    }

    return String(value);

  };


  const formatLitres = (value) => {

    return numberValue(value).toLocaleString(
      'en-IN',
      {
        minimumFractionDigits: 3,
        maximumFractionDigits: 3,
      }
    );

  };


  const formatPercentage = (value) => {

    return numberValue(value).toLocaleString(
      'en-IN',
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    ) + '%';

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
  // FETCH RECORDS
  // ============================================================

  const fetchRecords = async () => {

    try {

      setLoading(true);

      setError(null);


      const tenantId =
        user?.tenantId;

      const branchId =
        selectedBranch?.id;


      if (!tenantId) {

        setRecords([]);

        setError(
          'Tenant ID is not available.'
        );

        return;

      }


      if (!branchId) {

        setRecords([]);

        setError(
          'Please select a branch.'
        );

        return;

      }


      const token =
        localStorage.getItem('token');


     const url =
    `${PMS_BL_URL}/api/tank-reconciliation` +
    `?tenantId=${tenantId}&branchId=${branchId}`;

      console.log(
        'Fetching tank reconciliations:',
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
              `tank-reconciliation-${index}`;


            const openingStock =
              numberValue(
                item.openingStock
              );


            const purchases =
              numberValue(
                item.purchases
              );


            const dispenserLitres =
              numberValue(
                item.dispenserLitres
              );


            const expectedClosingStock =
              item.expectedClosingStock ??
              (
                openingStock +
                purchases -
                dispenserLitres
              );


            const actualClosingStock =
              numberValue(
                item.actualClosingStock
              );


            const varianceLitres =
              item.varianceLitres ??
              (
                actualClosingStock -
                numberValue(
                  expectedClosingStock
                )
              );


            const variancePercentage =
              item.variancePercentage ??
              (
                numberValue(
                  expectedClosingStock
                ) !== 0
                  ? (
                      Math.abs(
                        numberValue(
                          varianceLitres
                        )
                      ) /
                      numberValue(
                        expectedClosingStock
                      )
                    ) * 100
                  : 0
              );


            return {

              ...item,

              id: rowId,

              openingStock,

              purchases,

              dispenserLitres,

              expectedClosingStock:
                numberValue(
                  expectedClosingStock
                ),

              actualClosingStock,

              varianceLitres:
                numberValue(
                  varianceLitres
                ),

              variancePercentage:
                numberValue(
                  variancePercentage
                ),

              status:
                item.status ??
                (
                  numberValue(
                    varianceLitres
                  ) === 0
                    ? 'RECONCILED'
                    : 'VARIANCE'
                ),

            };

          });


      setRecords(normalized);


    } catch (err) {

      console.error(
        'Error loading tank reconciliation:',
        err
      );


      setRecords([]);


      setError(
        err.message ||
        'Failed to load tank reconciliations.'
      );


      showToast(
        'Failed to load tank reconciliations',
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
      field: 'tankId',
      headerName: 'Tank',
      minWidth: 120,
      flex: 0.8,

      renderCell: (params) => (

        <Typography variant="body2">

          {safeValue(
            params.row?.tankName ??
            params.row?.tankNumber ??
            params.row?.tankId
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
      field: 'openingStock',
      headerName: 'Opening Stock',
      minWidth: 140,
      flex: 0.9,

      renderCell: (params) => (

        <Typography variant="body2">

          {formatLitres(
            params.row?.openingStock
          )}{' '}
          L

        </Typography>

      ),
    },


    {
      field: 'purchases',
      headerName: 'Purchases',
      minWidth: 130,
      flex: 0.8,

      renderCell: (params) => (

        <Typography variant="body2">

          {formatLitres(
            params.row?.purchases
          )}{' '}
          L

        </Typography>

      ),
    },


    {
      field: 'dispenserLitres',
      headerName: 'Dispenser Litres',
      minWidth: 145,
      flex: 1,

      renderCell: (params) => (

        <Typography
          variant="body2"
          fontWeight={600}
        >

          {formatLitres(
            params.row?.dispenserLitres
          )}{' '}
          L

        </Typography>

      ),
    },


    {
      field: 'expectedClosingStock',
      headerName: 'Expected Closing',
      minWidth: 145,
      flex: 1,

      renderCell: (params) => (

        <Typography variant="body2">

          {formatLitres(
            params.row?.expectedClosingStock
          )}{' '}
          L

        </Typography>

      ),
    },


    {
      field: 'actualClosingStock',
      headerName: 'Actual Closing',
      minWidth: 140,
      flex: 0.9,

      renderCell: (params) => (

        <Typography
          variant="body2"
          fontWeight={600}
        >

          {formatLitres(
            params.row?.actualClosingStock
          )}{' '}
          L

        </Typography>

      ),
    },


    {
      field: 'varianceLitres',
      headerName: 'Variance',
      minWidth: 120,
      flex: 0.8,

      renderCell: (params) => {

        const value =
          numberValue(
            params.row?.varianceLitres
          );


        return (

          <Typography
            variant="body2"
            fontWeight={700}
            color={
              value === 0
                ? 'success.main'
                : 'warning.main'
            }
          >

            {formatLitres(value)} L

          </Typography>

        );

      },
    },


    {
      field: 'variancePercentage',
      headerName: 'Variance %',
      minWidth: 110,
      flex: 0.7,

      renderCell: (params) => {

        const value =
          numberValue(
            params.row?.variancePercentage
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

            {formatPercentage(value)}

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
              `/fuel/reconciliation/tank/` +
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
          Tank Reconciliation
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

                Tank Reconciliation

              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >

                Daily physical tank stock reconciliation.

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
                to="/fuel/reconciliation/tank/create"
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