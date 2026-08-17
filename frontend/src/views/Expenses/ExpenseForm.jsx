import React, { useState } from "react";
import { Link } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardContent,
  TextField,
  MenuItem,
  Button,
  Grid,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';

const ExpenseForm = () => {
  const [formData, setFormData] = useState({
    tenantId: 1,
    branchId: 1,
    expenseCategory: 'OTHER',
    expenseDate: new Date().toISOString().split('T')[0],
    amount: '',
    paymentMode: 'CASH',
    vendorName: '',
    invoiceNumber: '',
    description: '',
    createdBy: 1,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSave = () => {
    fetch(`${PMS_BL_URL}/api/expenses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    })
      .then(res => res.json())
      .then(data => {
        alert("Expense created successfully!");
        handleReset();
      })
      .catch(err => {
        console.error("Error saving expense:", err);
        alert("Error creating expense");
      });
  };

  const handleReset = () => {
    setFormData({
      tenantId: 1,
      branchId: 1,
      expenseCategory: 'OTHER',
      expenseDate: new Date().toISOString().split('T')[0],
      amount: '',
      paymentMode: 'CASH',
      vendorName: '',
      invoiceNumber: '',
      description: '',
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
          Expenses
        </MuiTypography>
      </Breadcrumb>

      <Card>
        <CardHeader title="Record Expense" />
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Expense Category"
                name="expenseCategory"
                value={formData.expenseCategory}
                onChange={handleChange}
              >
                <MenuItem value="SALARY">Salary</MenuItem>
                <MenuItem value="ELECTRICITY">Electricity</MenuItem>
                <MenuItem value="RENT">Rent</MenuItem>
                <MenuItem value="MAINTENANCE">Maintenance</MenuItem>
                <MenuItem value="FUEL_PURCHASE">Fuel Purchase</MenuItem>
                <MenuItem value="PRODUCT_PURCHASE">Product Purchase</MenuItem>
                <MenuItem value="OTHER">Other</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Expense Date"
                name="expenseDate"
                type="date"
                value={formData.expenseDate}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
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
                label="Vendor Name"
                name="vendorName"
                value={formData.vendorName}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Invoice Number"
                name="invoiceNumber"
                value={formData.invoiceNumber}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                name="description"
                multiline
                rows={3}
                value={formData.description}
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

export default ExpenseForm;
