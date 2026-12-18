
import React, { useEffect, useState, useCallback } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import PaymentIcon from '@mui/icons-material/Payment';
import RefreshIcon from '@mui/icons-material/Refresh';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';

import { DataGrid } from '@mui/x-data-grid';

import { PMS_BL_URL } from 'Constant';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';


export default function CreditCustomerTransactions({
  customer,
}) {

  // =========================================================
  // AUTH
  // =========================================================

  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();


  // =========================================================
  // CUSTOMER ID
  // =========================================================

  const customerId =
    customer?.customerId ??
    customer?.id;


  // =========================================================
  // TENANT / BRANCH
  // =========================================================

  const tenantId =
    user?.tenantId ??
    customer?.tenantId;

  const branchId =
    selectedBranch?.id ??
    customer?.branchId;


  // =========================================================
  // STATE
  // =========================================================

  const [transactions, setTransactions] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState('');


  // =========================================================
  // CREDIT SALE DIALOG
  // =========================================================

  const [creditSaleOpen, setCreditSaleOpen] =
    useState(false);

  const [creditSaleAmount, setCreditSaleAmount] =
    useState('');

  const [creditSaleReference, setCreditSaleReference] =
    useState('');

  const [creditSaleRemarks, setCreditSaleRemarks] =
    useState('');

  const [savingCreditSale, setSavingCreditSale] =
    useState(false);


  // =========================================================
  // PAYMENT DIALOG
  // =========================================================

  const [paymentOpen, setPaymentOpen] =
    useState(false);

  const [paymentAmount, setPaymentAmount] =
    useState('');

  const [paymentReference, setPaymentReference] =
    useState('');

  const [paymentRemarks, setPaymentRemarks] =
    useState('');

  const [savingPayment, setSavingPayment] =
    useState(false);


  // =========================================================
  // HELPERS
  // =========================================================

  const getOutstanding = () => {

    const value =
      customer?.currentBalance ??
      customer?.outstandingAmount ??
      customer?.outstanding ??
      customer?.balance ??
      0;

    const number = Number(value);

    return Number.isFinite(number)
      ? number
      : 0;
  };


  const getCreditLimit = () => {

    const value =
      customer?.creditLimit ??
      0;

    const number = Number(value);

    return Number.isFinite(number)
      ? number
      : 0;
  };


  const formatAmount = (value) => {

    const number = Number(value ?? 0);

    return Number.isFinite(number)
      ? number.toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : '0.00';
  };


  const getTransactionType = (row) => {

    return (
      row?.transactionType ??
      row?.type ??
      row?.entryType ??
      '-'
    );
  };


  const getTransactionAmount = (row) => {

    const value =
      row?.amount ??
      row?.transactionAmount ??
      row?.totalAmount ??
      0;

    const number = Number(value);

    return Number.isFinite(number)
      ? number
      : 0;
  };


  const getDebitAmount = (row) => {

    const type =
      getTransactionType(row)
        .toString()
        .toUpperCase();

    if (
      type.includes('CREDIT_SALE') ||
      type.includes('SALE') ||
      type.includes('OPENING_BALANCE')
    ) {
      return getTransactionAmount(row);
    }

    return 0;
  };


  const getCreditAmount = (row) => {

    const type =
      getTransactionType(row)
        .toString()
        .toUpperCase();

    if (
      type.includes('PAYMENT') ||
      type.includes('RECEIPT')
    ) {
      return getTransactionAmount(row);
    }

    return 0;
  };


  const getBalance = (row) => {

    const value =
      row?.balanceAfter ??
      row?.balance ??
      row?.runningBalance ??
      row?.outstandingBalance ??
      0;

    const number = Number(value);

    return Number.isFinite(number)
      ? number
      : 0;
  };


  const getReference = (row) => {

    return (
      row?.referenceNo ??
      row?.referenceNumber ??
      row?.reference ??
      '-'
    );
  };


  const getRemarks = (row) => {

    return (
      row?.remarks ??
      row?.description ??
      '-'
    );
  };


  const getDate = (row) => {

    const value =
      row?.transactionDate ??
      row?.transactionTime ??
      row?.createdAt ??
      row?.date;

    if (!value) {
      return '-';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleString('en-IN');
  };


  // =========================================================
  // FETCH TRANSACTIONS
  // =========================================================

  const fetchTransactions = useCallback(
    async (isRefresh = false) => {

      if (!customerId) {
        setTransactions([]);
        setLoading(false);
        return;
      }

      if (!tenantId || !branchId) {
        setError(
          'Tenant and branch information is required.'
        );
        setLoading(false);
        return;
      }

      try {

        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError('');

        const token =
          localStorage.getItem('token');


        const params =
          new URLSearchParams();

        params.append(
          'tenantId',
          tenantId
        );

        params.append(
          'branchId',
          branchId
        );


        // =====================================================
        // CURRENT BACKEND ENDPOINT
        // GET /api/credit-transactions/customer/{customerId}
        // =====================================================

        const response = await fetch(
          `${PMS_BL_URL}/api/credit-transactions/customer/${customerId}?${params.toString()}`,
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

          const errorText =
            await response.text();

          console.error(
            'Transaction history error:',
            errorText
          );

          throw new Error(
            `Failed to fetch transactions (${response.status})`
          );
        }


        const data =
          await response.json();


        setTransactions(
          Array.isArray(data)
            ? data
            : []
        );

      } catch (err) {

        console.error(
          'Error fetching customer transactions:',
          err
        );

        setTransactions([]);

        setError(
          'Failed to load customer transactions.'
        );

        if (!isRefresh) {

          showToast(
            'Failed to load customer transactions',
            'error'
          );
        }

      } finally {

        setLoading(false);
        setRefreshing(false);

      }

    },
    [
      customerId,
      tenantId,
      branchId,
      showToast,
    ]
  );


  // =========================================================
  // LOAD TRANSACTIONS
  // =========================================================

  useEffect(() => {

    fetchTransactions();

  }, [
    fetchTransactions,
  ]);


  // =========================================================
  // CREDIT SALE DIALOG
  // =========================================================

  const openCreditSale = () => {

    setCreditSaleAmount('');
    setCreditSaleReference('');
    setCreditSaleRemarks('');

    setCreditSaleOpen(true);
  };


  const closeCreditSale = () => {

    if (savingCreditSale) {
      return;
    }

    setCreditSaleOpen(false);
  };


  // =========================================================
  // SAVE CREDIT SALE
  // =========================================================

  const handleCreditSale = async () => {

    const amount =
      Number(creditSaleAmount);


    if (
      !creditSaleAmount ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {

      showToast(
        'Please enter a valid credit sale amount',
        'error'
      );

      return;
    }


    if (!tenantId || !branchId) {

      showToast(
        'Tenant and branch information is missing',
        'error'
      );

      return;
    }


    // =======================================================
    // CREDIT LIMIT CHECK
    // =======================================================

    const creditLimit =
      getCreditLimit();

    const currentOutstanding =
      getOutstanding();

    const newOutstanding =
      currentOutstanding + amount;


    if (
      creditLimit > 0 &&
      newOutstanding > creditLimit
    ) {

      const confirmed =
        window.confirm(
          `This credit sale will exceed the customer's credit limit of ₹${formatAmount(creditLimit)}.\n\nCurrent outstanding: ₹${formatAmount(currentOutstanding)}\nNew outstanding: ₹${formatAmount(newOutstanding)}\n\nContinue?`
        );

      if (!confirmed) {
        return;
      }
    }


    try {

      setSavingCreditSale(true);

      const token =
        localStorage.getItem('token');


      // =====================================================
      // CURRENT BACKEND EXPECTS REQUEST PARAMS
      //
      // POST /api/credit-transactions/credit-sale
      // =====================================================

      const params =
        new URLSearchParams();

      params.append(
        'tenantId',
        tenantId
      );

      params.append(
        'branchId',
        branchId
      );

      params.append(
        'customerId',
        customerId
      );

      params.append(
        'amount',
        amount
      );


      if (
        creditSaleReference &&
        creditSaleReference.trim()
      ) {

        params.append(
          'referenceNo',
          creditSaleReference.trim()
        );
      }


      if (
        creditSaleRemarks &&
        creditSaleRemarks.trim()
      ) {

        params.append(
          'remarks',
          creditSaleRemarks.trim()
        );
      }


      const response = await fetch(
        `${PMS_BL_URL}/api/credit-transactions/credit-sale?${params.toString()}`,
        {
          method: 'POST',
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );


      if (!response.ok) {

        const errorText =
          await response.text();

        console.error(
          'Credit sale error:',
          errorText
        );

        throw new Error(
          `Failed to record credit sale (${response.status})`
        );
      }


      showToast(
        'Credit sale recorded successfully',
        'success'
      );


      setCreditSaleOpen(false);

      setCreditSaleAmount('');
      setCreditSaleReference('');
      setCreditSaleRemarks('');


      // Reload ledger

      await fetchTransactions(true);

    } catch (err) {

      console.error(
        'Error recording credit sale:',
        err
      );

      showToast(
        err?.message ||
        'Failed to record credit sale',
        'error'
      );

    } finally {

      setSavingCreditSale(false);

    }
  };


  // =========================================================
  // PAYMENT DIALOG
  // =========================================================

  const openPayment = () => {

    setPaymentAmount('');
    setPaymentReference('');
    setPaymentRemarks('');

    setPaymentOpen(true);
  };


  const closePayment = () => {

    if (savingPayment) {
      return;
    }

    setPaymentOpen(false);
  };


  // =========================================================
  // SAVE PAYMENT
  // =========================================================

  const handlePayment = async () => {

    const amount =
      Number(paymentAmount);


    if (
      !paymentAmount ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {

      showToast(
        'Please enter a valid payment amount',
        'error'
      );

      return;
    }


    if (!tenantId || !branchId) {

      showToast(
        'Tenant and branch information is missing',
        'error'
      );

      return;
    }


    const outstanding =
      getOutstanding();


    if (amount > outstanding) {

      const confirmed =
        window.confirm(
          `Payment amount ₹${formatAmount(amount)} is greater than the current outstanding amount of ₹${formatAmount(outstanding)}.\n\nContinue?`
        );

      if (!confirmed) {
        return;
      }
    }


    try {

      setSavingPayment(true);

      const token =
        localStorage.getItem('token');


      // =====================================================
      // CURRENT BACKEND EXPECTS REQUEST PARAMS
      //
      // POST /api/credit-transactions/payment
      // =====================================================

      const params =
        new URLSearchParams();

      params.append(
        'tenantId',
        tenantId
      );

      params.append(
        'branchId',
        branchId
      );

      params.append(
        'customerId',
        customerId
      );

      params.append(
        'amount',
        amount
      );


      if (
        paymentReference &&
        paymentReference.trim()
      ) {

        params.append(
          'referenceNo',
          paymentReference.trim()
        );
      }


      if (
        paymentRemarks &&
        paymentRemarks.trim()
      ) {

        params.append(
          'remarks',
          paymentRemarks.trim()
        );
      }


      const response = await fetch(
        `${PMS_BL_URL}/api/credit-transactions/payment?${params.toString()}`,
        {
          method: 'POST',
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );


      if (!response.ok) {

        const errorText =
          await response.text();

        console.error(
          'Payment error:',
          errorText
        );

        throw new Error(
          `Failed to record payment (${response.status})`
        );
      }


      showToast(
        'Customer payment recorded successfully',
        'success'
      );


      setPaymentOpen(false);

      setPaymentAmount('');
      setPaymentReference('');
      setPaymentRemarks('');


      await fetchTransactions(true);

    } catch (err) {

      console.error(
        'Error recording payment:',
        err
      );

      showToast(
        err?.message ||
        'Failed to record customer payment',
        'error'
      );

    } finally {

      setSavingPayment(false);

    }
  };


  // =========================================================
  // DATAGRID COLUMNS
  // =========================================================

  const columns = [

    {
      field: 'transactionDate',
      headerName: 'Date',
      width: 190,

      renderCell: (params) => (

        <Typography variant="body2">
          {getDate(params.row)}
        </Typography>

      ),
    },


    {
      field: 'transactionType',
      headerName: 'Type',
      width: 170,

      renderCell: (params) => {

        const type =
          getTransactionType(params.row);

        const normalized =
          type
            .toString()
            .toUpperCase();


        const isPayment =
          normalized.includes('PAYMENT') ||
          normalized.includes('RECEIPT');


        const isSale =
          normalized.includes('SALE') ||
          normalized.includes('CREDIT');


        const isOpening =
          normalized.includes('OPENING');


        return (

          <Chip
            label={type}
            size="small"
            color={
              isPayment
                ? 'success'
                : isSale
                ? 'warning'
                : isOpening
                ? 'info'
                : 'default'
            }
          />

        );
      },
    },


    {
      field: 'referenceNo',
      headerName: 'Reference',
      width: 170,

      renderCell: (params) => (

        <Typography variant="body2">
          {getReference(params.row)}
        </Typography>

      ),
    },


    {
      field: 'debit',
      headerName: 'Debit (₹)',
      width: 150,
      type: 'number',

      renderCell: (params) => {

        const value =
          getDebitAmount(params.row);


        return (

          <Typography
            variant="body2"
            fontWeight={600}
            color={
              value > 0
                ? 'error.main'
                : 'text.secondary'
            }
          >

            {value > 0
              ? `₹${formatAmount(value)}`
              : '-'
            }

          </Typography>

        );
      },
    },


    {
      field: 'credit',
      headerName: 'Credit (₹)',
      width: 150,
      type: 'number',

      renderCell: (params) => {

        const value =
          getCreditAmount(params.row);


        return (

          <Typography
            variant="body2"
            fontWeight={600}
            color={
              value > 0
                ? 'success.main'
                : 'text.secondary'
            }
          >

            {value > 0
              ? `₹${formatAmount(value)}`
              : '-'
            }

          </Typography>

        );
      },
    },


    {
      field: 'balance',
      headerName: 'Balance (₹)',
      width: 160,
      type: 'number',

      renderCell: (params) => (

        <Typography
          variant="body2"
          fontWeight={700}
        >

          ₹
          {formatAmount(
            getBalance(params.row)
          )}

        </Typography>

      ),
    },


    {
      field: 'remarks',
      headerName: 'Remarks',
      width: 240,

      renderCell: (params) => {

        const remarks =
          getRemarks(params.row);


        return (

          <Tooltip title={remarks}>

            <Typography
              variant="body2"
              noWrap
              sx={{
                maxWidth: 220,
              }}
            >

              {remarks}

            </Typography>

          </Tooltip>

        );
      },
    },

  ];


  // =========================================================
  // RENDER
  // =========================================================

  return (

    <Box>

      {/* =====================================================
          HEADER
          ===================================================== */}

      <Card sx={{ mb: 3 }}>

        <CardContent>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: {
                xs: 'flex-start',
                md: 'center',
              },
              flexDirection: {
                xs: 'column',
                md: 'row',
              },
              gap: 2,
            }}
          >

            <Box>

              <Typography
                variant="h6"
                fontWeight={700}
              >
                Transactions
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Credit sales and customer payments
              </Typography>

            </Box>


            <Stack
              direction={{
                xs: 'column',
                sm: 'row',
              }}
              spacing={1}
            >

              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={openCreditSale}
              >
                Credit Sale
              </Button>


              <Button
                variant="contained"
                startIcon={<PaymentIcon />}
                onClick={openPayment}
              >
                Record Payment
              </Button>


              <Tooltip title="Refresh">

                <span>

                  <IconButton
                    onClick={() =>
                      fetchTransactions(true)
                    }
                    disabled={refreshing}
                  >

                    {refreshing ? (
                      <CircularProgress size={22} />
                    ) : (
                      <RefreshIcon />
                    )}

                  </IconButton>

                </span>

              </Tooltip>

            </Stack>

          </Box>

        </CardContent>

      </Card>


      {/* =====================================================
          SUMMARY
          ===================================================== */}

      <Grid
        container
        spacing={2}
        sx={{ mb: 3 }}
      >

        <Grid item xs={12} sm={4}>

          <Card>

            <CardContent>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Outstanding Balance
              </Typography>

              <Typography
                variant="h5"
                fontWeight={700}
                color="error.main"
                sx={{ mt: 1 }}
              >

                ₹
                {formatAmount(
                  getOutstanding()
                )}

              </Typography>

            </CardContent>

          </Card>

        </Grid>


        <Grid item xs={12} sm={4}>

          <Card>

            <CardContent>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Credit Limit
              </Typography>

              <Typography
                variant="h5"
                fontWeight={700}
                sx={{ mt: 1 }}
              >

                {getCreditLimit() === 0
                  ? 'Unlimited'
                  : `₹${formatAmount(
                      getCreditLimit()
                    )}`
                }

              </Typography>

            </CardContent>

          </Card>

        </Grid>


        <Grid item xs={12} sm={4}>

          <Card>

            <CardContent>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Available Credit
              </Typography>

              <Typography
                variant="h5"
                fontWeight={700}
                color="success.main"
                sx={{ mt: 1 }}
              >

                {getCreditLimit() === 0
                  ? 'Unlimited'
                  : `₹${formatAmount(
                      Math.max(
                        getCreditLimit() -
                        getOutstanding(),
                        0
                      )
                    )}`
                }

              </Typography>

            </CardContent>

          </Card>

        </Grid>

      </Grid>


      {/* =====================================================
          ERROR
          ===================================================== */}

      {error && (

        <Alert
          severity="error"
          sx={{ mb: 2 }}
        >
          {error}
        </Alert>

      )}


      {/* =====================================================
          TRANSACTION HISTORY
          ===================================================== */}

      <Card>

        <CardContent>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              mb: 2,
            }}
          >

            <ReceiptLongIcon />

            <Typography
              variant="h6"
              fontWeight={700}
            >
              Transaction History
            </Typography>

          </Box>


          <Divider sx={{ mb: 2 }} />


          <Box
            sx={{
              height: 500,
              width: '100%',
            }}
          >

            <DataGrid
              rows={transactions}
              columns={columns}
              loading={loading}

              getRowId={(row) =>
                row?.id ??
                row?.transactionId ??
                `${row?.customerId}-${row?.transactionDate}-${row?.referenceNo}-${row?.amount}`
              }

              pageSizeOptions={[
                10,
                25,
                50,
              ]}

              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 10,
                    page: 0,
                  },
                },
              }}

              disableRowSelectionOnClick

              sx={{
                border: 0,
              }}
            />

          </Box>

        </CardContent>

      </Card>


      {/* =====================================================
          CREDIT SALE DIALOG
          ===================================================== */}

      <Dialog
        open={creditSaleOpen}
        onClose={closeCreditSale}
        fullWidth
        maxWidth="sm"
      >

        <DialogTitle>
          Record Credit Sale
        </DialogTitle>


        <DialogContent>

          <Box sx={{ pt: 1 }}>

            <Alert
              severity="info"
              sx={{ mb: 3 }}
            >
              This transaction will increase the
              customer's outstanding balance.
            </Alert>


            <TextField
              fullWidth
              required
              label="Sale Amount"
              type="number"
              value={creditSaleAmount}

              onChange={(e) =>
                setCreditSaleAmount(
                  e.target.value
                )
              }

              inputProps={{
                min: 0,
                step: '0.01',
              }}

              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    ₹
                  </InputAdornment>
                ),
              }}

              sx={{ mb: 2 }}
            />


            <TextField
              fullWidth
              label="Reference No"
              placeholder="Invoice / Sale reference"
              value={creditSaleReference}

              onChange={(e) =>
                setCreditSaleReference(
                  e.target.value
                )
              }

              sx={{ mb: 2 }}
            />


            <TextField
              fullWidth
              label="Remarks"
              placeholder="Optional remarks"
              multiline
              minRows={3}
              value={creditSaleRemarks}

              onChange={(e) =>
                setCreditSaleRemarks(
                  e.target.value
                )
              }

            />

          </Box>

        </DialogContent>


        <DialogActions
          sx={{
            px: 3,
            pb: 2,
          }}
        >

          <Button
            onClick={closeCreditSale}
            disabled={savingCreditSale}
          >
            Cancel
          </Button>


          <Button
            variant="contained"

            startIcon={
              savingCreditSale
                ? (
                  <CircularProgress
                    size={18}
                    color="inherit"
                  />
                )
                : <AddIcon />
            }

            onClick={handleCreditSale}

            disabled={
              savingCreditSale ||
              !customerId
            }
          >

            {savingCreditSale
              ? 'Saving...'
              : 'Save Credit Sale'
            }

          </Button>

        </DialogActions>

      </Dialog>


      {/* =====================================================
          PAYMENT DIALOG
          ===================================================== */}

      <Dialog
        open={paymentOpen}
        onClose={closePayment}
        fullWidth
        maxWidth="sm"
      >

        <DialogTitle>
          Record Customer Payment
        </DialogTitle>


        <DialogContent>

          <Box sx={{ pt: 1 }}>

            <Alert
              severity="success"
              sx={{ mb: 3 }}
            >

              Current Outstanding: ₹
              {formatAmount(
                getOutstanding()
              )}

            </Alert>


            <TextField
              fullWidth
              required
              label="Payment Amount"
              type="number"
              value={paymentAmount}

              onChange={(e) =>
                setPaymentAmount(
                  e.target.value
                )
              }

              inputProps={{
                min: 0,
                step: '0.01',
              }}

              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    ₹
                  </InputAdornment>
                ),
              }}

              sx={{ mb: 2 }}
            />


            <TextField
              fullWidth
              label="Reference No"
              placeholder="UPI / Bank / Receipt No"
              value={paymentReference}

              onChange={(e) =>
                setPaymentReference(
                  e.target.value
                )
              }

              sx={{ mb: 2 }}
            />


            <TextField
              fullWidth
              label="Remarks"
              placeholder="Payment received"
              multiline
              minRows={3}
              value={paymentRemarks}

              onChange={(e) =>
                setPaymentRemarks(
                  e.target.value
                )
              }

            />

          </Box>

        </DialogContent>


        <DialogActions
          sx={{
            px: 3,
            pb: 2,
          }}
        >

          <Button
            onClick={closePayment}
            disabled={savingPayment}
          >
            Cancel
          </Button>


          <Button
            variant="contained"
            color="success"

            startIcon={
              savingPayment
                ? (
                  <CircularProgress
                    size={18}
                    color="inherit"
                  />
                )
                : <PaymentIcon />
            }

            onClick={handlePayment}

            disabled={
              savingPayment ||
              !customerId
            }
          >

            {savingPayment
              ? 'Saving...'
              : 'Save Payment'
            }

          </Button>

        </DialogActions>

      </Dialog>

    </Box>
  );
}

