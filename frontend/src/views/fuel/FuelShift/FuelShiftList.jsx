
import React, { useEffect, useState } from 'react';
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
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Grid,
  CircularProgress,
} from '@mui/material';

import { DataGrid } from '@mui/x-data-grid';

import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PaymentIcon from '@mui/icons-material/Payments';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';

import { PMS_BL_URL } from 'Constant';

import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';

import Breadcrumb from 'component/Breadcrumb';


export default function FuelShiftList() {

  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();

  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ============================================================
  // PAYMENT DIALOG STATE
  // ============================================================

  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);

  const [paymentLoading, setPaymentLoading] = useState(false);

  const [paymentError, setPaymentError] = useState(null);

  const [paymentSummary, setPaymentSummary] = useState(null);

  const [selectedPaymentShift, setSelectedPaymentShift] = useState(null);


  // ============================================================
  // SAFE VALUE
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

      if (value.staffName) {
        return value.staffName;
      }

      if (value.employeeName) {
        return value.employeeName;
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


  // ============================================================
  // MONEY FORMAT
  // ============================================================

  const formatAmount = (value) => {

    if (
      value === null ||
      value === undefined ||
      value === ''
    ) {
      return '₹0.00';
    }

    const number = Number(value);

    if (Number.isNaN(number)) {
      return '₹0.00';
    }

    return `₹${number.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };


  // ============================================================
  // DATE FORMAT
  // ============================================================

  const formatDateTime = (value) => {

    if (!value) {
      return '-';
    }

    try {

      const date = new Date(value);

      if (isNaN(date.getTime())) {
        return '-';
      }

      return date.toLocaleString();

    } catch (error) {

      return '-';

    }
  };


  // ============================================================
  // FETCH FUEL SHIFTS
  // ============================================================

  const fetchFuelShifts = async () => {

    try {

      setLoading(true);
      setError(null);

      const token = localStorage.getItem('token');

      const tenantId = user?.tenantId;
      const branchId = selectedBranch?.id;


      // --------------------------------------------------------
      // VALIDATION
      // --------------------------------------------------------

      if (!tenantId) {

        setShifts([]);

        setError('Tenant ID is not available.');

        return;
      }


      if (!branchId) {

        setShifts([]);

        setError('Please select a branch.');

        return;
      }


      // --------------------------------------------------------
      // URL
      // --------------------------------------------------------

      const url =
        `${PMS_BL_URL}/api/fuel-shift` +
        `?tenantId=${tenantId}` +
        `&branchId=${branchId}`;


      console.log(
        'Fetching fuel shifts:',
        url
      );


      // --------------------------------------------------------
      // API CALL
      // --------------------------------------------------------

      const response = await fetch(
        url,
        {
          method: 'GET',

          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );


      // --------------------------------------------------------
      // ERROR
      // --------------------------------------------------------

      if (!response.ok) {

        const errorText =
          await response.text();

        console.error(
          'Fuel Shift API Error:',
          response.status,
          errorText
        );

        throw new Error(
          errorText ||
          `Failed to fetch fuel shifts (${response.status})`
        );
      }


      // --------------------------------------------------------
      // RESPONSE
      // --------------------------------------------------------

      const data =
        await response.json();


      console.log(
        'Fuel Shift API Response:',
        data
      );


      // --------------------------------------------------------
      // HANDLE RESPONSE
      // --------------------------------------------------------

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


      // --------------------------------------------------------
      // NORMALIZE ROWS
      // --------------------------------------------------------

      const normalizedRows =
        list
          .filter(item => item != null)
          .map((item, index) => {

            const rowId =
              item.id ??
              item.shiftId ??
              item.fuelShiftId ??
              `shift-${index}`;


            return {

              ...item,

              id: rowId,

              shiftId:
                item.shiftId ??
                item.id ??
                item.fuelShiftId ??
                rowId,

              status:
                item.status ??
                'OPEN',

              openingMeter:
                item.openingMeter ??
                item.openingReading ??
                item.startMeter ??
                null,

              closingMeter:
                item.closingMeter ??
                item.closingReading ??
                item.endMeter ??
                null,

              notes:
                item.notes ??
                '',

              openedAt:
                item.openedAt ??
                item.startTime ??
                item.startedAt ??
                item.createdAt ??
                null,

              closedAt:
                item.closedAt ??
                item.endTime ??
                item.endedAt ??
                null,

            };

          });


      console.log(
        'Normalized Fuel Shift Rows:',
        normalizedRows
      );


      setShifts(normalizedRows);


    } catch (err) {

      console.error(
        'Error fetching fuel shifts:',
        err
      );

      setShifts([]);

      setError(
        err.message ||
        'Failed to load fuel shifts.'
      );

      showToast(
        'Failed to load fuel shifts',
        'error'
      );

    } finally {

      setLoading(false);

    }

  };


  // ============================================================
  // VIEW PAYMENT SUMMARY
  // ============================================================

  const handleViewPayment = async (shift) => {

    try {

      const tenantId = user?.tenantId;
      const branchId = selectedBranch?.id;

      const shiftId =
        shift?.id ??
        shift?.shiftId ??
        shift?.fuelShiftId;


      // --------------------------------------------------------
      // VALIDATION
      // --------------------------------------------------------

      if (!tenantId) {

        showToast(
          'Tenant ID is not available',
          'error'
        );

        return;
      }


      if (!branchId) {

        showToast(
          'Please select a branch',
          'error'
        );

        return;
      }


      if (!shiftId) {

        showToast(
          'Shift ID is not available',
          'error'
        );

        return;
      }


      // --------------------------------------------------------
      // OPEN DIALOG
      // --------------------------------------------------------

      setSelectedPaymentShift(shift);

      setPaymentDialogOpen(true);

      setPaymentLoading(true);

      setPaymentError(null);

      setPaymentSummary(null);


      // --------------------------------------------------------
      // TOKEN
      // --------------------------------------------------------

      const token =
        localStorage.getItem('token');


      // --------------------------------------------------------
      // PAYMENT SUMMARY API
      // --------------------------------------------------------

      const url =
        `${PMS_BL_URL}/api/fuel-shift-payment-summary` +
        `/${tenantId}` +
        `/${branchId}` +
        `/${shiftId}`;


      console.log(
        'Fetching payment summary:',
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


      // --------------------------------------------------------
      // 404
      // --------------------------------------------------------

      if (response.status === 404) {

        setPaymentError(
          'Payment summary is not available for this shift.'
        );

        return;
      }


      // --------------------------------------------------------
      // OTHER ERROR
      // --------------------------------------------------------

      if (!response.ok) {

        const errorText =
          await response.text();

        console.error(
          'Payment Summary API Error:',
          response.status,
          errorText
        );

        throw new Error(
          errorText ||
          `Failed to load payment summary (${response.status})`
        );
      }


      // --------------------------------------------------------
      // RESPONSE
      // --------------------------------------------------------

      const data =
        await response.json();


      console.log(
        'Payment Summary Response:',
        data
      );


      setPaymentSummary(data);


    } catch (err) {

      console.error(
        'Error loading payment summary:',
        err
      );

      setPaymentError(
        err.message ||
        'Failed to load payment summary.'
      );

      showToast(
        'Failed to load payment summary',
        'error'
      );

    } finally {

      setPaymentLoading(false);

    }

  };


  // ============================================================
  // CLOSE PAYMENT DIALOG
  // ============================================================

  const handleClosePaymentDialog = () => {

    setPaymentDialogOpen(false);

    setPaymentSummary(null);

    setPaymentError(null);

    setSelectedPaymentShift(null);

  };


  // ============================================================
  // LOAD ON BRANCH / TENANT CHANGE
  // ============================================================

  useEffect(() => {

    if (
      user?.tenantId &&
      selectedBranch?.id
    ) {

      fetchFuelShifts();

    }

  }, [
    user?.tenantId,
    selectedBranch?.id
  ]);


  // ============================================================
  // STATUS CHIP
  // ============================================================

  const renderStatus = (status) => {

    const value =
      String(status || 'OPEN')
        .toUpperCase();


    let color = 'default';


    if (
      value === 'OPEN' ||
      value === 'ACTIVE'
    ) {

      color = 'success';

    }


    if (
      value === 'CLOSED' ||
      value === 'COMPLETED'
    ) {

      color = 'default';

    }


    if (
      value === 'CANCELLED' ||
      value === 'INACTIVE'
    ) {

      color = 'error';

    }


    return (
      <Chip
        label={value}
        color={color}
        size="small"
      />
    );

  };


  // ============================================================
  // COLUMNS
  // ============================================================

  const columns = [

    // ----------------------------------------------------------
    // SHIFT ID
    // ----------------------------------------------------------

    {
      field: 'shiftId',
      headerName: 'Shift ID',
      minWidth: 100,
      flex: 0.7,

      renderCell: (params) => (

        <Typography variant="body2">

          {safeValue(
            params.row?.shiftId
          )}

        </Typography>

      ),
    },


    // ----------------------------------------------------------
    // STAFF
    // ----------------------------------------------------------

    {
      field: 'staffName',
      headerName: 'Nozzle Man',
      minWidth: 160,
      flex: 1,

      renderCell: (params) => {

        const row =
          params.row || {};

        const value =
          row.staffName ??
          row.employeeName ??
          row.staff?.name ??
          row.staff?.employeeName ??
          row.staffId;

        return (

          <Typography variant="body2">

            {safeValue(value)}

          </Typography>

        );

      },
    },


    // ----------------------------------------------------------
    // DISPENSER
    // ----------------------------------------------------------

    {
      field: 'dispenser',
      headerName: 'Dispenser',
      minWidth: 140,
      flex: 1,

      renderCell: (params) => {

        const row =
          params.row || {};

        const value =
          row.dispenserName ??
          row.dispenserCode ??
          row.dispenser?.name ??
          row.dispenser?.dispenserCode ??
          row.dispenserId;

        return (

          <Typography variant="body2">

            {safeValue(value)}

          </Typography>

        );

      },
    },


    // ----------------------------------------------------------
    // OPENING METER
    // ----------------------------------------------------------

    {
      field: 'openingMeter',
      headerName: 'Opening Meter',
      minWidth: 140,
      flex: 0.9,

      renderCell: (params) => (

        <Typography variant="body2">

          {safeValue(
            params.row?.openingMeter
          )}

        </Typography>

      ),
    },


    // ----------------------------------------------------------
    // CLOSING METER
    // ----------------------------------------------------------

    {
      field: 'closingMeter',
      headerName: 'Closing Meter',
      minWidth: 140,
      flex: 0.9,

      renderCell: (params) => (

        <Typography variant="body2">

          {safeValue(
            params.row?.closingMeter
          )}

        </Typography>

      ),
    },


    // ----------------------------------------------------------
    // START TIME
    // ----------------------------------------------------------

    {
      field: 'openedAt',
      headerName: 'Start Time',
      minWidth: 180,
      flex: 1.1,

      renderCell: (params) => (

        <Typography variant="body2">

          {formatDateTime(
            params.row?.openedAt
          )}

        </Typography>

      ),
    },


    // ----------------------------------------------------------
    // CLOSE TIME
    // ----------------------------------------------------------

    {
      field: 'closedAt',
      headerName: 'Close Time',
      minWidth: 180,
      flex: 1.1,

      renderCell: (params) => (

        <Typography variant="body2">

          {formatDateTime(
            params.row?.closedAt
          )}

        </Typography>

      ),
    },


    // ----------------------------------------------------------
    // STATUS
    // ----------------------------------------------------------

    {
      field: 'status',
      headerName: 'Status',
      minWidth: 110,
      flex: 0.7,

      renderCell: (params) =>
        renderStatus(
          params.row?.status
        ),
    },


    // ----------------------------------------------------------
    // ACTIONS
    // ----------------------------------------------------------

    {
      field: 'actions',
      headerName: 'Actions',
      minWidth: 180,
      flex: 1,
      sortable: false,
      filterable: false,

      renderCell: (params) => {

        const id =
          params.row?.id;


        return (

          <Box
            sx={{
              display: 'flex',
              gap: 0.5,
            }}
          >

            {/* -----------------------------------------------
                VIEW SHIFT
            ------------------------------------------------ */}

            <Tooltip title="View Shift">

              <IconButton
                component={Link}
                to={`/fuel/fuel-shifts/${id}`}
                size="small"
              >

                <VisibilityIcon />

              </IconButton>

            </Tooltip>


            {/* -----------------------------------------------
                VIEW PAYMENT
            ------------------------------------------------ */}

            <Tooltip title="View Payment">

              <IconButton
                size="small"
                color="primary"
                onClick={() =>
                  handleViewPayment(
                    params.row
                  )
                }
              >

                <PaymentIcon />

              </IconButton>

            </Tooltip>


            {/* -----------------------------------------------
                CLOSE SHIFT
            ------------------------------------------------ */}

            {String(
              params.row?.status || ''
            ).toUpperCase() === 'OPEN' && (

              <Tooltip title="Close Shift">

                <IconButton
                  component={Link}
                  to={`/fuel/shift/close/${id}`}
                  size="small"
                  color="warning"
                >

                  <CloseIcon />

                </IconButton>

              </Tooltip>

            )}

          </Box>

        );

      },
    },

  ];


  // ============================================================
  // PAGE
  // ============================================================

  return (

    <>

      {/* ======================================================
          BREADCRUMB
      ====================================================== */}

      <Breadcrumb>

        <Typography
          component={Link}
          to="/"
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
          Fuel Shifts
        </Typography>

      </Breadcrumb>


      {/* ======================================================
          CARD
      ====================================================== */}

      <Card>

        <CardContent>

          {/* ==================================================
              HEADER
          ================================================== */}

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
                Fuel Shifts
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Manage nozzle man opening and closing shifts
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
                onClick={fetchFuelShifts}
                disabled={loading}
              >
                Refresh
              </Button>


              <Button
                variant="contained"
                startIcon={<AddIcon />}
                component={Link}
                to="/fuel/shift/create"
              >
                Start New Shift
              </Button>

            </Box>

          </Box>


          {/* ==================================================
              ERROR
          ================================================== */}

          {error && (

            <Alert
              severity="error"
              sx={{ mb: 2 }}
            >
              {error}
            </Alert>

          )}


          {/* ==================================================
              BRANCH INFO
          ================================================== */}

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


          {/* ==================================================
              DATA GRID
          ================================================== */}

          <Box
            sx={{
              width: '100%',
              minHeight: 450,
            }}
          >

            <DataGrid

              rows={shifts}

              columns={columns}

              loading={loading}

              getRowId={(row) =>
                row.id ??
                row.shiftId
              }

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


      {/* ========================================================
          PAYMENT SUMMARY DIALOG
      ======================================================== */}

      <Dialog
        open={paymentDialogOpen}
        onClose={handleClosePaymentDialog}
        fullWidth
        maxWidth="sm"
      >

        {/* ====================================================
            TITLE
        ==================================================== */}

        <DialogTitle>

          <Box>

            <Typography
              variant="h5"
              fontWeight={600}
            >
              Payment Summary
            </Typography>

            {selectedPaymentShift && (

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Shift ID:{' '}
                {safeValue(
                  selectedPaymentShift.shiftId ??
                  selectedPaymentShift.id
                )}
              </Typography>

            )}

          </Box>

        </DialogTitle>


        <Divider />


        {/* ====================================================
            CONTENT
        ==================================================== */}

        <DialogContent
          sx={{
            pt: 3,
          }}
        >

          {/* ==================================================
              LOADING
          ================================================== */}

          {paymentLoading && (

            <Box
              sx={{
                minHeight: 250,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: 2,
              }}
            >

              <CircularProgress />

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Loading payment details...
              </Typography>

            </Box>

          )}


          {/* ==================================================
              ERROR
          ================================================== */}

          {!paymentLoading &&
            paymentError && (

              <Alert severity="warning">

                {paymentError}

              </Alert>

            )}


          {/* ==================================================
              PAYMENT DATA
          ================================================== */}

          {!paymentLoading &&
            !paymentError &&
            paymentSummary && (

              <Box>

                {/* --------------------------------------------
                    SHIFT INFORMATION
                -------------------------------------------- */}

                <Box
                  sx={{
                    p: 2,
                    mb: 2,
                    borderRadius: 1,
                    bgcolor: 'background.default',
                  }}
                >

                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    sx={{ mb: 1 }}
                  >
                    Shift Information
                  </Typography>


                  <Grid container spacing={2}>

                    <Grid item xs={6}>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Shift ID
                      </Typography>

                      <Typography
                        variant="body2"
                        fontWeight={600}
                      >
                        {safeValue(
                          selectedPaymentShift?.shiftId ??
                          selectedPaymentShift?.id
                        )}
                      </Typography>

                    </Grid>


                    <Grid item xs={6}>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Shift Number
                      </Typography>

                      <Typography
                        variant="body2"
                        fontWeight={600}
                      >
                        {safeValue(
                          selectedPaymentShift?.shiftNumber
                        )}
                      </Typography>

                    </Grid>

                  </Grid>

                </Box>


                {/* --------------------------------------------
                    EXPECTED SALES
                -------------------------------------------- */}

                <Box
                  sx={{
                    p: 2,
                    mb: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                  }}
                >

                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    sx={{ mb: 2 }}
                  >
                    Sales
                  </Typography>


                  <Grid container spacing={2}>

                    <Grid item xs={6}>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Expected Sales
                      </Typography>

                      <Typography
                        variant="h6"
                        fontWeight={600}
                      >
                        {formatAmount(
                          paymentSummary.expectedSalesAmount
                        )}
                      </Typography>

                    </Grid>


                    <Grid item xs={6}>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Total Collected
                      </Typography>

                      <Typography
                        variant="h6"
                        fontWeight={600}
                      >
                        {formatAmount(
                          paymentSummary.totalCollected
                        )}
                      </Typography>

                    </Grid>

                  </Grid>

                </Box>


                {/* --------------------------------------------
                    PAYMENT METHODS
                -------------------------------------------- */}

                <Box
                  sx={{
                    p: 2,
                    mb: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                  }}
                >

                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    sx={{ mb: 2 }}
                  >
                    Payment Details
                  </Typography>


                  <Grid container spacing={2}>

                    {/* CASH */}

                    <Grid item xs={6}>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Cash
                      </Typography>

                      <Typography
                        variant="body1"
                        fontWeight={600}
                      >
                        {formatAmount(
                          paymentSummary.cashCollected
                        )}
                      </Typography>

                    </Grid>


                    {/* UPI */}

                    <Grid item xs={6}>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        UPI
                      </Typography>

                      <Typography
                        variant="body1"
                        fontWeight={600}
                      >
                        {formatAmount(
                          paymentSummary.upiCollected
                        )}
                      </Typography>

                    </Grid>


                    {/* CARD */}

                    <Grid item xs={6}>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Card
                      </Typography>

                      <Typography
                        variant="body1"
                        fontWeight={600}
                      >
                        {formatAmount(
                          paymentSummary.cardCollected
                        )}
                      </Typography>

                    </Grid>


                    {/* CREDIT */}

                    <Grid item xs={6}>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Credit
                      </Typography>

                      <Typography
                        variant="body1"
                        fontWeight={600}
                      >
                        {formatAmount(
                          paymentSummary.creditCollected
                        )}
                      </Typography>

                    </Grid>

                  </Grid>

                </Box>


                {/* --------------------------------------------
                    DIFFERENCE
                -------------------------------------------- */}

                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1,
                    bgcolor:
                      Number(
                        paymentSummary.differenceAmount || 0
                      ) === 0
                        ? 'success.light'
                        : 'warning.light',
                  }}
                >

                  <Grid container spacing={2}>

                    <Grid item xs={6}>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Difference
                      </Typography>

                      <Typography
                        variant="h6"
                        fontWeight={700}
                      >
                        {formatAmount(
                          paymentSummary.differenceAmount
                        )}
                      </Typography>

                    </Grid>


                    <Grid item xs={6}>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Summary ID
                      </Typography>

                      <Typography
                        variant="body1"
                        fontWeight={600}
                      >
                        {safeValue(
                          paymentSummary.id
                        )}
                      </Typography>

                    </Grid>

                  </Grid>

                </Box>


                {/* --------------------------------------------
                    NOTES
                -------------------------------------------- */}

                {paymentSummary.notes && (

                  <Box sx={{ mt: 2 }}>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Notes
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{
                        mt: 0.5,
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      {paymentSummary.notes}
                    </Typography>

                  </Box>

                )}

              </Box>

            )}

        </DialogContent>


        {/* ====================================================
            ACTIONS
        ==================================================== */}

        <DialogActions>

          <Button
            onClick={handleClosePaymentDialog}
            variant="outlined"
          >
            Close
          </Button>

        </DialogActions>

      </Dialog>

    </>

  );

}

