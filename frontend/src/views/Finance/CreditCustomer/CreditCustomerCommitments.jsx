import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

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
import EditIcon from '@mui/icons-material/Edit';
import RefreshIcon from '@mui/icons-material/Refresh';
import CancelIcon from '@mui/icons-material/Cancel';
import PaymentsIcon from '@mui/icons-material/Payments';

import { DataGrid } from '@mui/x-data-grid';

import { PMS_BL_URL } from 'Constant';

import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';


export default function CreditCustomerCommitments({
  customer,
}) {

  // =========================================================
  // AUTH
  // =========================================================

  const {
    user,
    selectedBranch,
  } = useAuth();

  const {
    showToast,
  } = useToast();


  // =========================================================
  // CUSTOMER
  // =========================================================

  const customerId =
    customer?.customerId ??
    customer?.id;

  const tenantId =
    user?.tenantId ??
    customer?.tenantId;

  const branchId =
    selectedBranch?.id ??
    customer?.branchId;


  // =========================================================
  // STATE
  // =========================================================

  const [commitments, setCommitments] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState('');


  // =========================================================
  // CREATE / EDIT DIALOG
  // =========================================================

  const [dialogOpen, setDialogOpen] =
    useState(false);

  const [editingId, setEditingId] =
    useState(null);

  const [commitmentDate, setCommitmentDate] =
    useState('');

  const [dueDate, setDueDate] =
    useState('');

  const [amount, setAmount] =
    useState('');

  const [referenceNo, setReferenceNo] =
    useState('');

  const [remarks, setRemarks] =
    useState('');

  const [saving, setSaving] =
    useState(false);


  // =========================================================
  // PAYMENT DIALOG
  // =========================================================

  const [paymentOpen, setPaymentOpen] =
    useState(false);

  const [paymentCommitment, setPaymentCommitment] =
    useState(null);

  const [paymentAmount, setPaymentAmount] =
    useState('');

  const [savingPayment, setSavingPayment] =
    useState(false);


  // =========================================================
  // HELPERS
  // =========================================================

  const formatAmount = (value) => {

    const number = Number(value ?? 0);

    return Number.isFinite(number)
      ? number.toLocaleString(
          'en-IN',
          {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }
        )
      : '0.00';
  };


  const formatDate = (value) => {

    if (!value) {
      return '-';
    }

    const date =
      new Date(value);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return value;
    }

    return date.toLocaleDateString(
      'en-IN'
    );
  };


  const getStatusColor = (status) => {

    switch (
      String(status || '')
        .toUpperCase()
    ) {

      case 'PAID':
        return 'success';

      case 'PARTIAL':
        return 'info';

      case 'OVERDUE':
        return 'error';

      case 'CANCELLED':
        return 'default';

      case 'PENDING':
      default:
        return 'warning';
    }
  };


  const todayString = () => {

    const date =
      new Date();

    const year =
      date.getFullYear();

    const month =
      String(
        date.getMonth() + 1
      ).padStart(2, '0');

    const day =
      String(
        date.getDate()
      ).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };


  // =========================================================
  // FETCH
  // =========================================================

  const fetchCommitments = useCallback(
    async (isRefresh = false) => {

      if (
        !customerId ||
        !tenantId ||
        !branchId
      ) {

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

        const response =
          await fetch(
            `${PMS_BL_URL}/api/credit-customer-commitments/customer/${customerId}?tenantId=${tenantId}&branchId=${branchId}`,
            {
              method: 'GET',

              headers: {
                Authorization:
                  `Bearer ${token}`,

                Accept:
                  'application/json',
              },
            }
          );

        if (!response.ok) {

          const errorText =
            await response.text();

          console.error(
            'Commitment fetch error:',
            errorText
          );

          throw new Error(
            `Failed to fetch commitments (${response.status})`
          );
        }

        const data =
            await response.json();

        setCommitments(
          Array.isArray(data)
            ? data
            : []
        );

      } catch (err) {

        console.error(
          'Commitment fetch error:',
          err
        );

        setError(
          'Failed to load customer commitments.'
        );

        showToast(
          'Failed to load customer commitments',
          'error'
        );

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


  useEffect(() => {

    fetchCommitments();

  }, [
    fetchCommitments,
  ]);


  // =========================================================
  // SUMMARY
  // =========================================================

  const summary = useMemo(() => {

    let total = 0;
    let paid = 0;
    let remaining = 0;
    let overdue = 0;

    commitments.forEach(
      (item) => {

        total +=
          Number(
            item.amount ?? 0
          );

        paid +=
          Number(
            item.paidAmount ?? 0
          );

        remaining +=
          Number(
            item.remainingAmount ?? 0
          );

        if (
          String(item.status)
            .toUpperCase() ===
          'OVERDUE'
        ) {
          overdue += 1;
        }
      }
    );

    return {
      total,
      paid,
      remaining,
      overdue,
    };

  }, [
    commitments,
  ]);


  // =========================================================
  // OPEN CREATE
  // =========================================================

  const openCreate = () => {

    setEditingId(null);

    setCommitmentDate(
      todayString()
    );

    setDueDate('');

    setAmount('');

    setReferenceNo('');

    setRemarks('');

    setDialogOpen(true);
  };


  // =========================================================
  // OPEN EDIT
  // =========================================================

  const openEdit = (row) => {

    if (
      row.status === 'PAID' ||
      row.status === 'CANCELLED'
    ) {

      showToast(
        'This commitment cannot be edited',
        'warning'
      );

      return;
    }

    setEditingId(row.id);

    setCommitmentDate(
      row.commitmentDate || ''
    );

    setDueDate(
      row.dueDate || ''
    );

    setAmount(
      row.amount ?? ''
    );

    setReferenceNo(
      row.referenceNo ?? ''
    );

    setRemarks(
      row.remarks ?? ''
    );

    setDialogOpen(true);
  };


  const closeDialog = () => {

    if (saving) {
      return;
    }

    setDialogOpen(false);
  };


  // =========================================================
  // SAVE
  // =========================================================

  const handleSave = async () => {

    const numericAmount =
      Number(amount);

    if (
      !Number.isFinite(
        numericAmount
      ) ||
      numericAmount <= 0
    ) {

      showToast(
        'Please enter a valid amount',
        'error'
      );

      return;
    }

    if (!commitmentDate) {

      showToast(
        'Commitment date is required',
        'error'
      );

      return;
    }

    if (!dueDate) {

      showToast(
        'Due date is required',
        'error'
      );

      return;
    }

    if (
      new Date(dueDate) <
      new Date(commitmentDate)
    ) {

      showToast(
        'Due date cannot be before commitment date',
        'error'
      );

      return;
    }

    try {

      setSaving(true);

      const token =
        localStorage.getItem('token');

      const payload = {

        tenantId:
          Number(tenantId),

        branchId:
          Number(branchId),

        customerId:
          Number(customerId),

        commitmentDate,

        dueDate,

        amount:
          numericAmount,

        referenceNo:
          referenceNo.trim() || null,

        remarks:
          remarks.trim() || null,
      };

      const url =
        editingId
          ? `${PMS_BL_URL}/api/credit-customer-commitments/${editingId}`
          : `${PMS_BL_URL}/api/credit-customer-commitments`;

      const response =
        await fetch(
          url,
          {
            method:
              editingId
                ? 'PUT'
                : 'POST',

            headers: {
              Authorization:
                `Bearer ${token}`,

              'Content-Type':
                'application/json',

              Accept:
                'application/json',
            },

            body:
              JSON.stringify(
                payload
              ),
          }
        );

      if (!response.ok) {

        const errorText =
          await response.text();

        console.error(
          'Commitment save error:',
          errorText
        );

        throw new Error(
          errorText ||
          `Failed to save commitment (${response.status})`
        );
      }

      showToast(
        editingId
          ? 'Commitment updated successfully'
          : 'Commitment created successfully',
        'success'
      );

      setDialogOpen(false);

      await fetchCommitments(true);

    } catch (err) {

      console.error(
        'Commitment save error:',
        err
      );

      showToast(
        err.message ||
        'Failed to save commitment',
        'error'
      );

    } finally {

      setSaving(false);
    }
  };


  // =========================================================
  // CANCEL COMMITMENT
  // =========================================================

  const handleCancel = async (row) => {

    if (
      !window.confirm(
        'Are you sure you want to cancel this commitment?'
      )
    ) {
      return;
    }

    try {

      const token =
        localStorage.getItem('token');

      const response =
        await fetch(
          `${PMS_BL_URL}/api/credit-customer-commitments/${row.id}/cancel?tenantId=${tenantId}&branchId=${branchId}`,
          {
            method: 'PUT',

            headers: {
              Authorization:
                `Bearer ${token}`,

              Accept:
                'application/json',
            },
          }
        );

      if (!response.ok) {

        const text =
          await response.text();

        throw new Error(
          text ||
          'Failed to cancel commitment'
        );
      }

      showToast(
        'Commitment cancelled',
        'success'
      );

      await fetchCommitments(true);

    } catch (err) {

      console.error(err);

      showToast(
        err.message ||
        'Failed to cancel commitment',
        'error'
      );
    }
  };


  // =========================================================
  // OPEN PAYMENT
  // =========================================================

  const openPayment = (row) => {

    setPaymentCommitment(row);

    setPaymentAmount(
      row.remainingAmount ?? ''
    );

    setPaymentOpen(true);
  };


  const closePayment = () => {

    if (savingPayment) {
      return;
    }

    setPaymentOpen(false);

    setPaymentCommitment(null);

    setPaymentAmount('');
  };


  // =========================================================
  // RECORD PAYMENT
  // =========================================================

  const handlePayment = async () => {

    const numericAmount =
      Number(paymentAmount);

    if (
      !Number.isFinite(
        numericAmount
      ) ||
      numericAmount <= 0
    ) {

      showToast(
        'Please enter a valid payment amount',
        'error'
      );

      return;
    }

    const remaining =
      Number(
        paymentCommitment
          ?.remainingAmount ?? 0
      );

    if (
      numericAmount >
      remaining
    ) {

      showToast(
        'Payment cannot exceed remaining commitment amount',
        'error'
      );

      return;
    }

    try {

      setSavingPayment(true);

      const token =
        localStorage.getItem('token');

      const response =
        await fetch(
          `${PMS_BL_URL}/api/credit-customer-commitments/${paymentCommitment.id}/payment?tenantId=${tenantId}&branchId=${branchId}&amount=${numericAmount}`,
          {
            method: 'POST',

            headers: {
              Authorization:
                `Bearer ${token}`,

              Accept:
                'application/json',
            },
          }
        );

      if (!response.ok) {

        const text =
          await response.text();

        throw new Error(
          text ||
          'Failed to record payment'
        );
      }

      showToast(
        'Commitment payment recorded',
        'success'
      );

      closePayment();

      await fetchCommitments(true);

    } catch (err) {

      console.error(
        err
      );

      showToast(
        err.message ||
        'Failed to record payment',
        'error'
      );

    } finally {

      setSavingPayment(false);
    }
  };


  // =========================================================
  // COLUMNS
  // =========================================================

  const columns = useMemo(
    () => [

      {
        field: 'commitmentDate',
        headerName: 'Commitment Date',
        width: 150,

        renderCell: (params) => (
          <Typography variant="body2">
            {formatDate(
              params.row.commitmentDate
            )}
          </Typography>
        ),
      },

      {
        field: 'dueDate',
        headerName: 'Due Date',
        width: 140,

        renderCell: (params) => (
          <Typography
            variant="body2"
            fontWeight={600}
          >
            {formatDate(
              params.row.dueDate
            )}
          </Typography>
        ),
      },

      {
        field: 'amount',
        headerName: 'Amount',
        width: 140,
        type: 'number',

        renderCell: (params) => (
          <Typography
            fontWeight={600}
          >
            ₹
            {formatAmount(
              params.row.amount
            )}
          </Typography>
        ),
      },

      {
        field: 'paidAmount',
        headerName: 'Paid',
        width: 130,
        type: 'number',

        renderCell: (params) => (
          <Typography
            color="success.main"
            fontWeight={600}
          >
            ₹
            {formatAmount(
              params.row.paidAmount
            )}
          </Typography>
        ),
      },

      {
        field: 'remainingAmount',
        headerName: 'Remaining',
        width: 140,
        type: 'number',

        renderCell: (params) => (
          <Typography
            color="error.main"
            fontWeight={700}
          >
            ₹
            {formatAmount(
              params.row.remainingAmount
            )}
          </Typography>
        ),
      },

      {
        field: 'status',
        headerName: 'Status',
        width: 130,

        renderCell: (params) => (
          <Chip
            label={
              params.row.status
            }
            size="small"
            color={
              getStatusColor(
                params.row.status
              )
            }
          />
        ),
      },

      {
        field: 'referenceNo',
        headerName: 'Reference',
        width: 150,

        renderCell: (params) => (
          <Typography variant="body2">
            {params.row.referenceNo || '-'}
          </Typography>
        ),
      },

      {
        field: 'remarks',
        headerName: 'Remarks',
        width: 220,

        renderCell: (params) => (
          <Tooltip
            title={
              params.row.remarks || ''
            }
          >
            <Typography
              variant="body2"
              noWrap
              sx={{
                maxWidth: 200,
              }}
            >
              {params.row.remarks || '-'}
            </Typography>
          </Tooltip>
        ),
      },

      {
        field: 'actions',
        headerName: 'Actions',
        width: 170,
        sortable: false,
        filterable: false,

        renderCell: (params) => {

          const row =
            params.row;

          const canEdit =
            row.status !== 'PAID' &&
            row.status !== 'CANCELLED';

          return (
            <Stack
              direction="row"
              spacing={0.5}
            >

              {canEdit && (
                <Tooltip title="Edit">

                  <IconButton
                    size="small"
                    onClick={() =>
                      openEdit(row)
                    }
                  >
                    <EditIcon
                      fontSize="small"
                    />
                  </IconButton>

                </Tooltip>
              )}

              {canEdit && (
                <Tooltip title="Record Payment">

                  <IconButton
                    size="small"
                    color="success"
                    onClick={() =>
                      openPayment(row)
                    }
                  >
                    <PaymentsIcon
                      fontSize="small"
                    />
                  </IconButton>

                </Tooltip>
              )}

              {canEdit && (
                <Tooltip title="Cancel">

                  <IconButton
                    size="small"
                    color="error"
                    onClick={() =>
                      handleCancel(row)
                    }
                  >
                    <CancelIcon
                      fontSize="small"
                    />
                  </IconButton>

                </Tooltip>
              )}

            </Stack>
          );
        },
      },

    ],
    []
  );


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
              justifyContent:
                'space-between',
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
                Payment Commitments
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Track promised payment dates
                and commitment status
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
                variant="contained"
                startIcon={
                  <AddIcon />
                }
                onClick={
                  openCreate
                }
              >
                New Commitment
              </Button>

              <Tooltip title="Refresh">

                <span>

                  <IconButton
                    onClick={() =>
                      fetchCommitments(true)
                    }
                    disabled={
                      refreshing
                    }
                  >

                    {refreshing ? (
                      <CircularProgress
                        size={22}
                      />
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

        <Grid
          item
          xs={12}
          sm={6}
          md={3}
        >

          <Card>
            <CardContent>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Total Commitments
              </Typography>

              <Typography
                variant="h5"
                fontWeight={700}
                sx={{ mt: 1 }}
              >
                ₹
                {formatAmount(
                  summary.total
                )}
              </Typography>

            </CardContent>
          </Card>

        </Grid>


        <Grid
          item
          xs={12}
          sm={6}
          md={3}
        >

          <Card>
            <CardContent>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Paid
              </Typography>

              <Typography
                variant="h5"
                fontWeight={700}
                color="success.main"
                sx={{ mt: 1 }}
              >
                ₹
                {formatAmount(
                  summary.paid
                )}
              </Typography>

            </CardContent>
          </Card>

        </Grid>


        <Grid
          item
          xs={12}
          sm={6}
          md={3}
        >

          <Card>
            <CardContent>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Remaining
              </Typography>

              <Typography
                variant="h5"
                fontWeight={700}
                color="error.main"
                sx={{ mt: 1 }}
              >
                ₹
                {formatAmount(
                  summary.remaining
                )}
              </Typography>

            </CardContent>
          </Card>

        </Grid>


        <Grid
          item
          xs={12}
          sm={6}
          md={3}
        >

          <Card>
            <CardContent>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Overdue
              </Typography>

              <Typography
                variant="h5"
                fontWeight={700}
                color="error.main"
                sx={{ mt: 1 }}
              >
                {summary.overdue}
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
          TABLE
          ===================================================== */}

      <Card>

        <CardContent>

          <Typography
            variant="h6"
            fontWeight={700}
            sx={{ mb: 2 }}
          >
            Commitment History
          </Typography>

          <Divider sx={{ mb: 2 }} />

          <Box
            sx={{
              height: 520,
              width: '100%',
            }}
          >

            <DataGrid
              rows={commitments}
              columns={columns}
              loading={loading}

              getRowId={(row) =>
                row.id
              }

              pageSizeOptions={[
                10,
                25,
                50,
              ]}

              initialState={{
                pagination: {
                  paginationModel: {
                    page: 0,
                    pageSize: 10,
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
          CREATE / EDIT DIALOG
          ===================================================== */}

      <Dialog
        open={dialogOpen}
        onClose={closeDialog}
        fullWidth
        maxWidth="sm"
      >

        <DialogTitle>

          {editingId
            ? 'Edit Payment Commitment'
            : 'New Payment Commitment'}

        </DialogTitle>

        <DialogContent>

          <Box sx={{ pt: 1 }}>

            <Alert
              severity="info"
              sx={{ mb: 3 }}
            >
              Record the amount and date the
              customer has committed to pay.
            </Alert>


            <Grid
              container
              spacing={2}
            >

              <Grid
                item
                xs={12}
                sm={6}
              >

                <TextField
                  fullWidth
                  required
                  label="Commitment Date"
                  type="date"
                  value={
                    commitmentDate
                  }
                  onChange={(e) =>
                    setCommitmentDate(
                      e.target.value
                    )
                  }
                  InputLabelProps={{
                    shrink: true,
                  }}
                />

              </Grid>


              <Grid
                item
                xs={12}
                sm={6}
              >

                <TextField
                  fullWidth
                  required
                  label="Due Date"
                  type="date"
                  value={
                    dueDate
                  }
                  onChange={(e) =>
                    setDueDate(
                      e.target.value
                    )
                  }
                  InputLabelProps={{
                    shrink: true,
                  }}
                />

              </Grid>


              <Grid
                item
                xs={12}
              >

                <TextField
                  fullWidth
                  required
                  label="Commitment Amount"
                  type="number"
                  value={
                    amount
                  }
                  onChange={(e) =>
                    setAmount(
                      e.target.value
                    )
                  }
                  inputProps={{
                    min: 0,
                    step: '0.01',
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment
                        position="start"
                      >
                        ₹
                      </InputAdornment>
                    ),
                  }}
                />

              </Grid>


              <Grid
                item
                xs={12}
              >

                <TextField
                  fullWidth
                  label="Reference No"
                  placeholder="Promise / follow-up reference"
                  value={
                    referenceNo
                  }
                  onChange={(e) =>
                    setReferenceNo(
                      e.target.value
                    )
                  }
                />

              </Grid>


              <Grid
                item
                xs={12}
              >

                <TextField
                  fullWidth
                  label="Remarks"
                  placeholder="Customer commitment details"
                  multiline
                  minRows={3}
                  value={
                    remarks
                  }
                  onChange={(e) =>
                    setRemarks(
                      e.target.value
                    )
                  }
                />

              </Grid>

            </Grid>

          </Box>

        </DialogContent>

        <DialogActions
          sx={{
            px: 3,
            pb: 2,
          }}
        >

          <Button
            onClick={
              closeDialog
            }
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            startIcon={
              saving
                ? (
                  <CircularProgress
                    size={18}
                    color="inherit"
                  />
                )
                : <AddIcon />
            }
            onClick={
              handleSave
            }
            disabled={
              saving
            }
          >

            {saving
              ? 'Saving...'
              : editingId
                ? 'Update Commitment'
                : 'Create Commitment'}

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
          Record Commitment Payment
        </DialogTitle>

        <DialogContent>

          <Box sx={{ pt: 1 }}>

            <Alert
              severity="success"
              sx={{ mb: 3 }}
            >

              Remaining commitment:

              {' '}
              <strong>
                ₹
                {formatAmount(
                  paymentCommitment
                    ?.remainingAmount
                )}
              </strong>

            </Alert>


            <TextField
              fullWidth
              required
              label="Payment Amount"
              type="number"
              value={
                paymentAmount
              }
              onChange={(e) =>
                setPaymentAmount(
                  e.target.value
                )
              }
              inputProps={{
                min: 0,
                max:
                  paymentCommitment
                    ?.remainingAmount,
                step: '0.01',
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment
                    position="start"
                  >
                    ₹
                  </InputAdornment>
                ),
              }}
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
            onClick={
              closePayment
            }
            disabled={
              savingPayment
            }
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
                : <PaymentsIcon />
            }
            onClick={
              handlePayment
            }
            disabled={
              savingPayment
            }
          >

            {savingPayment
              ? 'Saving...'
              : 'Record Payment'}

          </Button>

        </DialogActions>

      </Dialog>

    </Box>
  );
}