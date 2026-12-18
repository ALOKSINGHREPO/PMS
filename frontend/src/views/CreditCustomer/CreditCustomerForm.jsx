import React, { useEffect, useState } from "react";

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
  Grid,
  IconButton,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import PaymentIcon from "@mui/icons-material/Payment";
import VisibilityIcon from "@mui/icons-material/Visibility";

const API = "http://localhost:8080/api";

const tenantId = 8;
const branchId = 8;

const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
};

export default function CreditCustomers() {

  const [customers, setCustomers] = useState([]);

  const [loading, setLoading] = useState(false);

  const [openCustomer, setOpenCustomer] =
    useState(false);

  const [openPayment, setOpenPayment] =
    useState(false);

  const [openCommitment, setOpenCommitment] =
    useState(false);

  const [selectedCustomer, setSelectedCustomer] =
    useState(null);

  const [history, setHistory] = useState([]);

  const [alerts, setAlerts] = useState([]);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const [customerForm, setCustomerForm] = useState({
    customerCode: "",
    customerName: "",
    mobile: "",
    email: "",
    address: "",
    creditLimit: "",
    openingBalance: "",
    creditDays: 30,
    status: "ACTIVE",
  });

  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    referenceNo: "",
    remarks: "",
  });

  const [commitmentForm, setCommitmentForm] =
    useState({
      promisedAmount: "",
      dueDate: "",
      remarks: "",
    });

  // =====================================================
  // LOAD CUSTOMERS
  // =====================================================

  const loadCustomers = async () => {

    try {

      setLoading(true);

      const response = await fetch(
        `${API}/credit-customers?tenantId=${tenantId}&branchId=${branchId}`
      );

      if (!response.ok) {
        throw new Error("Failed to load customers");
      }

      const data = await response.json();

      setCustomers(data);

    } catch (error) {

      showMessage(
        error.message,
        "error"
      );

    } finally {

      setLoading(false);
    }
  };

  // =====================================================
  // LOAD ALERTS
  // =====================================================

  const loadAlerts = async () => {

    try {

      const response = await fetch(
        `${API}/payment-commitments/alerts?tenantId=${tenantId}&branchId=${branchId}&daysAhead=3`
      );

      if (!response.ok) {
        return;
      }

      const data = await response.json();

      setAlerts(data);

    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {

    loadCustomers();
    loadAlerts();

  }, []);

  // =====================================================
  // MESSAGE
  // =====================================================

  const showMessage = (
    message,
    severity = "success"
  ) => {

    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  // =====================================================
  // CREATE CUSTOMER
  // =====================================================

  const createCustomer = async () => {

    try {

      const response = await fetch(
        `${API}/credit-customers/${tenantId}/${branchId}`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            ...customerForm,
            creditLimit:
              Number(customerForm.creditLimit || 0),

            openingBalance:
              Number(customerForm.openingBalance || 0),

            creditDays:
              Number(customerForm.creditDays || 0),
          }),
        }
      );

      if (!response.ok) {

        const text = await response.text();

        throw new Error(
          text || "Failed to create customer"
        );
      }

      showMessage(
        "Customer created successfully"
      );

      setOpenCustomer(false);

      setCustomerForm({
        customerCode: "",
        customerName: "",
        mobile: "",
        email: "",
        address: "",
        creditLimit: "",
        openingBalance: "",
        creditDays: 30,
        status: "ACTIVE",
      });

      loadCustomers();

    } catch (error) {

      showMessage(
        error.message,
        "error"
      );
    }
  };

  // =====================================================
  // CUSTOMER HISTORY
  // =====================================================

  const viewHistory = async (customer) => {

    try {

      setSelectedCustomer(customer);

      const response = await fetch(
        `${API}/credit-transactions/customer/${customer.id}?tenantId=${tenantId}&branchId=${branchId}`
      );

      if (!response.ok) {
        throw new Error(
          "Failed to load history"
        );
      }

      const data = await response.json();

      setHistory(data);

    } catch (error) {

      showMessage(
        error.message,
        "error"
      );
    }
  };

  // =====================================================
  // PAYMENT
  // =====================================================

  const makePayment = async () => {

    if (!selectedCustomer) {
      return;
    }

    if (
      !paymentForm.amount ||
      Number(paymentForm.amount) <= 0
    ) {

      showMessage(
        "Enter valid payment amount",
        "error"
      );

      return;
    }

    try {

      const params = new URLSearchParams();

      params.append(
        "tenantId",
        tenantId
      );

      params.append(
        "branchId",
        branchId
      );

      params.append(
        "customerId",
        selectedCustomer.id
      );

      params.append(
        "amount",
        paymentForm.amount
      );

      if (paymentForm.referenceNo) {
        params.append(
          "referenceNo",
          paymentForm.referenceNo
        );
      }

      if (paymentForm.remarks) {
        params.append(
          "remarks",
          paymentForm.remarks
        );
      }

      const response = await fetch(
        `${API}/credit-transactions/payment?${params.toString()}`,
        {
          method: "POST",
        }
      );

      if (!response.ok) {

        const text =
          await response.text();

        throw new Error(
          text || "Payment failed"
        );
      }

      showMessage(
        "Payment recorded successfully"
      );

      setOpenPayment(false);

      setPaymentForm({
        amount: "",
        referenceNo: "",
        remarks: "",
      });

      loadCustomers();

      viewHistory(selectedCustomer);

    } catch (error) {

      showMessage(
        error.message,
        "error"
      );
    }
  };

  // =====================================================
  // COMMITMENT
  // =====================================================

  const createCommitment = async () => {

    if (!selectedCustomer) {
      return;
    }

    try {

      const response = await fetch(
        `${API}/payment-commitments/${tenantId}/${branchId}`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            customerId:
              selectedCustomer.id,

            promisedAmount:
              Number(
                commitmentForm.promisedAmount
              ),

            dueDate:
              commitmentForm.dueDate,

            remarks:
              commitmentForm.remarks,
          }),
        }
      );

      if (!response.ok) {

        const text =
          await response.text();

        throw new Error(
          text || "Failed to create commitment"
        );
      }

      showMessage(
        "Payment commitment created"
      );

      setOpenCommitment(false);

      setCommitmentForm({
        promisedAmount: "",
        dueDate: "",
        remarks: "",
      });

      loadAlerts();

    } catch (error) {

      showMessage(
        error.message,
        "error"
      );
    }
  };

  // =====================================================
  // SUMMARY
  // =====================================================

  const totalOutstanding =
    customers.reduce(
      (sum, c) =>
        sum + Number(c.currentBalance || 0),
      0
    );

  const totalCreditLimit =
    customers.reduce(
      (sum, c) =>
        sum + Number(c.creditLimit || 0),
      0
    );

  const overdueCount =
    alerts.filter(
      a => a.status === "OVERDUE"
    ).length;

  // =====================================================
  // UI
  // =====================================================

  return (
    <Box sx={{ p: 3 }}>

      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >

        <Box>

          <Typography
            variant="h5"
            fontWeight={700}
          >
            Credit Customers
          </Typography>

          <Typography
            color="text.secondary"
          >
            Manage customer credit and payments
          </Typography>

        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() =>
            setOpenCustomer(true)
          }
        >
          Add Customer
        </Button>

      </Box>

      {/* ================================================= */}
      {/* ALERTS */}
      {/* ================================================= */}

      {alerts.length > 0 && (

        <Box mb={3}>

          {alerts.map(alert => (

            <Alert
              key={alert.id}
              severity={
                alert.status === "OVERDUE"
                  ? "error"
                  : alert.status === "DUE_TODAY"
                  ? "warning"
                  : "info"
              }
              sx={{ mb: 1 }}
            >

              <strong>
                {alert.customerName}
              </strong>

              {" — "}

              {formatCurrency(
                alert.remainingAmount
              )}

              {" "}

              {alert.status === "OVERDUE"
                ? "payment is overdue"
                : alert.status === "DUE_TODAY"
                ? "payment is due today"
                : `payment due on ${alert.dueDate}`}
            </Alert>

          ))}

        </Box>
      )}

      {/* ================================================= */}
      {/* SUMMARY */}
      {/* ================================================= */}

      <Grid
        container
        spacing={2}
        mb={3}
      >

        <Grid item xs={12} md={4}>

          <Card>

            <CardContent>

              <Typography
                color="text.secondary"
              >
                Total Customers
              </Typography>

              <Typography
                variant="h4"
                fontWeight={700}
              >
                {customers.length}
              </Typography>

            </CardContent>

          </Card>

        </Grid>

        <Grid item xs={12} md={4}>

          <Card>

            <CardContent>

              <Typography
                color="text.secondary"
              >
                Total Outstanding
              </Typography>

              <Typography
                variant="h4"
                fontWeight={700}
              >
                {formatCurrency(
                  totalOutstanding
                )}
              </Typography>

            </CardContent>

          </Card>

        </Grid>

        <Grid item xs={12} md={4}>

          <Card>

            <CardContent>

              <Typography
                color="text.secondary"
              >
                Overdue Commitments
              </Typography>

              <Typography
                variant="h4"
                fontWeight={700}
              >
                {overdueCount}
              </Typography>

            </CardContent>

          </Card>

        </Grid>

      </Grid>

      {/* ================================================= */}
      {/* CUSTOMER TABLE */}
      {/* ================================================= */}

      <Card>

        <CardContent>

          {loading ? (

            <Box
              display="flex"
              justifyContent="center"
              p={5}
            >
              <CircularProgress />
            </Box>

          ) : (

            <Box sx={{ overflowX: "auto" }}>

              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                }}
              >

                <thead>

                  <tr>

                    <th align="left">
                      Code
                    </th>

                    <th align="left">
                      Customer
                    </th>

                    <th align="left">
                      Mobile
                    </th>

                    <th align="right">
                      Credit Limit
                    </th>

                    <th align="right">
                      Outstanding
                    </th>

                    <th align="center">
                      Status
                    </th>

                    <th align="center">
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {customers.map(customer => (

                    <tr
                      key={customer.id}
                      style={{
                        borderTop:
                          "1px solid #eee",
                      }}
                    >

                      <td>
                        {customer.customerCode}
                      </td>

                      <td>
                        <strong>
                          {customer.customerName}
                        </strong>
                      </td>

                      <td>
                        {customer.mobile || "-"}
                      </td>

                      <td align="right">

                        {formatCurrency(
                          customer.creditLimit
                        )}

                      </td>

                      <td align="right">

                        <strong>

                          {formatCurrency(
                            customer.currentBalance
                          )}

                        </strong>

                      </td>

                      <td align="center">

                        <Chip
                          label={
                            customer.status
                          }
                          size="small"
                          color={
                            customer.status ===
                            "ACTIVE"
                              ? "success"
                              : "default"
                          }
                        />

                      </td>

                      <td align="center">

                        <IconButton
                          title="History"
                          onClick={() =>
                            viewHistory(
                              customer
                            )
                          }
                        >
                          <VisibilityIcon />
                        </IconButton>

                        <IconButton
                          title="Payment"
                          color="success"
                          onClick={() => {

                            setSelectedCustomer(
                              customer
                            );

                            setOpenPayment(
                              true
                            );

                          }}
                        >
                          <PaymentIcon />
                        </IconButton>

                        <Button
                          size="small"
                          onClick={() => {

                            setSelectedCustomer(
                              customer
                            );

                            setOpenCommitment(
                              true
                            );

                          }}
                        >
                          Commitment
                        </Button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </Box>

          )}

        </CardContent>

      </Card>

      {/* ================================================= */}
      {/* ADD CUSTOMER DIALOG */}
      {/* ================================================= */}

      <Dialog
        open={openCustomer}
        onClose={() =>
          setOpenCustomer(false)
        }
        fullWidth
        maxWidth="md"
      >

        <DialogTitle>
          Add Credit Customer
        </DialogTitle>

        <DialogContent>

          <Grid
            container
            spacing={2}
            sx={{ mt: 0.5 }}
          >

            <Grid item xs={12} md={6}>

              <TextField
                fullWidth
                label="Customer Code"
                value={
                  customerForm.customerCode
                }
                onChange={e =>
                  setCustomerForm({
                    ...customerForm,
                    customerCode:
                      e.target.value,
                  })
                }
              />

            </Grid>

            <Grid item xs={12} md={6}>

              <TextField
                fullWidth
                label="Customer Name"
                value={
                  customerForm.customerName
                }
                onChange={e =>
                  setCustomerForm({
                    ...customerForm,
                    customerName:
                      e.target.value,
                  })
                }
              />

            </Grid>

            <Grid item xs={12} md={6}>

              <TextField
                fullWidth
                label="Mobile"
                value={
                  customerForm.mobile
                }
                onChange={e =>
                  setCustomerForm({
                    ...customerForm,
                    mobile:
                      e.target.value,
                  })
                }
              />

            </Grid>

            <Grid item xs={12} md={6}>

              <TextField
                fullWidth
                label="Email"
                value={
                  customerForm.email
                }
                onChange={e =>
                  setCustomerForm({
                    ...customerForm,
                    email:
                      e.target.value,
                  })
                }
              />

            </Grid>

            <Grid item xs={12}>

              <TextField
                fullWidth
                label="Address"
                value={
                  customerForm.address
                }
                onChange={e =>
                  setCustomerForm({
                    ...customerForm,
                    address:
                      e.target.value,
                  })
                }
              />

            </Grid>

            <Grid item xs={12} md={4}>

              <TextField
                fullWidth
                type="number"
                label="Credit Limit"
                value={
                  customerForm.creditLimit
                }
                onChange={e =>
                  setCustomerForm({
                    ...customerForm,
                    creditLimit:
                      e.target.value,
                  })
                }
              />

            </Grid>

            <Grid item xs={12} md={4}>

              <TextField
                fullWidth
                type="number"
                label="Opening Balance"
                value={
                  customerForm.openingBalance
                }
                onChange={e =>
                  setCustomerForm({
                    ...customerForm,
                    openingBalance:
                      e.target.value,
                  })
                }
              />

            </Grid>

            <Grid item xs={12} md={4}>

              <TextField
                fullWidth
                type="number"
                label="Credit Days"
                value={
                  customerForm.creditDays
                }
                onChange={e =>
                  setCustomerForm({
                    ...customerForm,
                    creditDays:
                      e.target.value,
                  })
                }
              />

            </Grid>

          </Grid>

        </DialogContent>

        <DialogActions>

          <Button
            onClick={() =>
              setOpenCustomer(false)
            }
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={createCustomer}
          >
            Save
          </Button>

        </DialogActions>

      </Dialog>

      {/* ================================================= */}
      {/* PAYMENT DIALOG */}
      {/* ================================================= */}

      <Dialog
        open={openPayment}
        onClose={() =>
          setOpenPayment(false)
        }
        fullWidth
        maxWidth="sm"
      >

        <DialogTitle>
          Record Payment
        </DialogTitle>

        <DialogContent>

          {selectedCustomer && (

            <Alert
              severity="info"
              sx={{ mb: 2 }}
            >

              {selectedCustomer.customerName}

              {" — Outstanding: "}

              <strong>
                {formatCurrency(
                  selectedCustomer.currentBalance
                )}
              </strong>

            </Alert>

          )}

          <TextField
            fullWidth
            type="number"
            label="Payment Amount"
            sx={{ mb: 2 }}
            value={
              paymentForm.amount
            }
            onChange={e =>
              setPaymentForm({
                ...paymentForm,
                amount:
                  e.target.value,
              })
            }
          />

          <TextField
            fullWidth
            label="Reference No"
            sx={{ mb: 2 }}
            value={
              paymentForm.referenceNo
            }
            onChange={e =>
              setPaymentForm({
                ...paymentForm,
                referenceNo:
                  e.target.value,
              })
            }
          />

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Remarks"
            value={
              paymentForm.remarks
            }
            onChange={e =>
              setPaymentForm({
                ...paymentForm,
                remarks:
                  e.target.value,
              })
            }
          />

        </DialogContent>

        <DialogActions>

          <Button
            onClick={() =>
              setOpenPayment(false)
            }
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            color="success"
            onClick={makePayment}
          >
            Record Payment
          </Button>

        </DialogActions>

      </Dialog>

      {/* ================================================= */}
      {/* COMMITMENT DIALOG */}
      {/* ================================================= */}

      <Dialog
        open={openCommitment}
        onClose={() =>
          setOpenCommitment(false)
        }
        fullWidth
        maxWidth="sm"
      >

        <DialogTitle>
          Payment Commitment
        </DialogTitle>

        <DialogContent>

          {selectedCustomer && (

            <Alert
              severity="info"
              sx={{ mb: 2 }}
            >

              Customer:

              {" "}

              <strong>
                {selectedCustomer.customerName}
              </strong>

              <br />

              Outstanding:

              {" "}

              <strong>
                {formatCurrency(
                  selectedCustomer.currentBalance
                )}
              </strong>

            </Alert>

          )}

          <TextField
            fullWidth
            type="number"
            label="Promised Amount"
            sx={{ mb: 2 }}
            value={
              commitmentForm.promisedAmount
            }
            onChange={e =>
              setCommitmentForm({
                ...commitmentForm,
                promisedAmount:
                  e.target.value,
              })
            }
          />

          <TextField
            fullWidth
            type="date"
            label="Payment Due Date"
            InputLabelProps={{
              shrink: true,
            }}
            sx={{ mb: 2 }}
            value={
              commitmentForm.dueDate
            }
            onChange={e =>
              setCommitmentForm({
                ...commitmentForm,
                dueDate:
                  e.target.value,
              })
            }
          />

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Remarks"
            value={
              commitmentForm.remarks
            }
            onChange={e =>
              setCommitmentForm({
                ...commitmentForm,
                remarks:
                  e.target.value,
              })
            }
          />

        </DialogContent>

        <DialogActions>

          <Button
            onClick={() =>
              setOpenCommitment(false)
            }
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={createCommitment}
          >
            Save Commitment
          </Button>

        </DialogActions>

      </Dialog>

      {/* ================================================= */}
      {/* HISTORY DIALOG */}
      {/* ================================================= */}

      <Dialog
        open={selectedCustomer !== null &&
          history.length >= 0 &&
          false}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() =>
          setSnackbar({
            ...snackbar,
            open: false,
          })
        }
      >

        <Alert
          severity={snackbar.severity}
          onClose={() =>
            setSnackbar({
              ...snackbar,
              open: false,
            })
          }
        >
          {snackbar.message}
        </Alert>

      </Snackbar>

    </Box>
  );
}