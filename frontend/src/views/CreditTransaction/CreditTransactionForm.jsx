import React, { useState, useEffect } from "react";
import { Link } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardContent,
  TextField,
  MenuItem,
  Button,
  Grid,
  Typography,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';

const CreditTransactionForm = () => {
  const [customers, setCustomers] = useState([]);
  const [formData, setFormData] = useState({
    tenantId: 1,
    branchId: 1,
    customerId: '',
    transactionType: 'PAYMENT',
    transactionDate: new Date().toISOString(),
    amount: '',
    balanceBefore: 0,
    balanceAfter: 0,
    paymentMode: 'CASH',
    referenceNumber: '',
    remarks: '',
    createdBy: 1,
  });

  useEffect(() => {
    fetch(`${PMS_BL_URL}/api/credit-customers`)
      .then(res => res.json())
      .then(data => setCustomers(data))
      .catch(err => console.error("Error fetching customers:", err));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSave = () => {
    const endpoint = formData.transactionType === 'SALE' 
      ? '/sale' 
      : formData.transactionType === 'PAYMENT' 
      ? '/payment' 
      : '/adjustment';

    fetch(`${PMS_BL_URL}/api/credit-transactions${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    })
      .then(res => res.json())
      .then(data => {
        alert("Transaction recorded successfully!");
        handleReset();
      })
      .catch(err => {
        console.error("Error saving transaction:", err);
        alert("Error recording transaction");
      });
  };

  const handleReset = () => {
    setFormData({
      tenantId: 1,
      branchId: 1,
      customerId: '',
      transactionType: 'PAYMENT',
      transactionDate: new Date().toISOString(),
      amount: '',
      balanceBefore: 0,
      balanceAfter: 0,
      paymentMode: 'CASH',
      referenceNumber: '',
      remarks: '',
      createdBy: 1,
    });
  };

  return (
    <>
      <Breadcrumb>
        <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Credit Transactions
        </MuiTypography>
      </Breadcrumb>

      <Card>
        <CardHeader title="Record Credit Transaction" />
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Select Customer"
                name="customerId"
                value={formData.customerId}
                onChange={handleChange}
              >
                {customers.map((customer) => (
                  <MenuItem key={customer.id} value={customer.id}>
                    {customer.customerName} - {customer.customerCode}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Transaction Type"
                name="transactionType"
                value={formData.transactionType}
                onChange={handleChange}
              >
                <MenuItem value="SALE">Sale</MenuItem>
                <MenuItem value="PAYMENT">Payment</MenuItem>
                <MenuItem value="ADJUSTMENT">Adjustment</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Amount (₹)"
                name="amount"
                type="number"
                value={formData.amount}
                onChange={handleChange}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Payment Mode"
                name="paymentMode"
                value={formData.paymentMode}
                onChange={handleChange}
              >
                <MenuItem value="CASH">Cash</MenuItem>
                <MenuItem value="BANK_TRANSFER">Bank Transfer</MenuItem>
                <MenuItem value="CHEQUE">Cheque</MenuItem>
                <MenuItem value="CARD">Card</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Balance Before (₹)"
                name="balanceBefore"
                type="number"
                value={formData.balanceBefore}
                onChange={handleChange}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Balance After (₹)"
                name="balanceAfter"
                type="number"
                value={formData.balanceAfter}
                onChange={handleChange}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Reference Number"
                name="referenceNumber"
                value={formData.referenceNumber}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Transaction Date"
                name="transactionDate"
                type="datetime-local"
                value={formData.transactionDate.slice(0, 16)}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Remarks"
                name="remarks"
                multiline
                rows={3}
                value={formData.remarks}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} display="flex" justifyContent="space-between">
              <Button variant="contained" color="primary" onClick={handleSave}>
                Save
              </Button>
              <Button variant="outlined" color="secondary" onClick={handleReset}>
                Reset
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </>
  );
};

export default CreditTransactionForm;
