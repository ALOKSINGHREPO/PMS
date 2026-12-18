import React, { useState } from "react";
import { Link, useNavigate } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardContent,
  TextField,
  MenuItem,
  Button,
  Grid,
  Box,
  Alert,
  CircularProgress,
  Typography,
  Select,
  InputLabel,
  FormControl,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import MuiTypography from '@mui/material/Typography';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

const ExpenseForm = () => {
  const navigate = useNavigate();
  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState({
    tenantId: user?.tenantId || '',
    branchId: selectedBranch?.id || '',
    expenseCategory: 'OTHER',
    expenseDate: new Date().toISOString().split('T')[0],
    amount: '',
    paymentMode: 'CASH',
    vendorName: '',
    invoiceNumber: '',
    description: '',
    createdBy: user?.id || '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSave = async () => {
    if (!selectedBranch?.id) {
      setError('Please select a branch from the dropdown before recording an expense.');
      return;
    }

    setLoading(true);
    setError(null);

    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${PMS_BL_URL}/api/expenses`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          tenantId: user?.tenantId,
          branchId: selectedBranch?.id,
          createdBy: user?.id,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to save expense: ${errorText}`);
      }

      showToast("Expense created successfully!", 'success');
      handleReset();
    } catch (err) {
      console.error("Error saving expense:", err);
      setError(err.message);
      showToast("Error creating expense", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      tenantId: user?.tenantId || '',
      branchId: selectedBranch?.id || '',
      expenseCategory: 'OTHER',
      expenseDate: new Date().toISOString().split('T')[0],
      amount: '',
      paymentMode: 'CASH',
      vendorName: '',
      invoiceNumber: '',
      description: '',
      createdBy: user?.id || '',
    });
    setError(null);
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
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box sx={{ mb: 3, p: 2, bgcolor: 'background.default', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Selected Branch
            </Typography>
            <Typography variant="h6" color={selectedBranch ? 'primary' : 'error'}>
              {selectedBranch ? selectedBranch.branchName : 'No branch selected - Please select a branch from the dropdown above'}
            </Typography>
          </Box>

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Expense Category</InputLabel>
                <Select
                  name="expenseCategory"
                  value={formData.expenseCategory}
                  onChange={handleChange}
                  label="Expense Category"
                >
                  <MenuItem value="SALARY">Salary</MenuItem>
                  <MenuItem value="ELECTRICITY">Electricity</MenuItem>
                  <MenuItem value="RENT">Rent</MenuItem>
                  <MenuItem value="MAINTENANCE">Maintenance</MenuItem>
                  <MenuItem value="FUEL_PURCHASE">Fuel Purchase</MenuItem>
                  <MenuItem value="PRODUCT_PURCHASE">Product Purchase</MenuItem>
                  <MenuItem value="OTHER">Other</MenuItem>
                </Select>
              </FormControl>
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
                required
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
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Payment Mode</InputLabel>
                <Select
                  name="paymentMode"
                  value={formData.paymentMode}
                  onChange={handleChange}
                  label="Payment Mode"
                >
                  <MenuItem value="CASH">Cash</MenuItem>
                  <MenuItem value="BANK_TRANSFER">Bank Transfer</MenuItem>
                  <MenuItem value="CHEQUE">Cheque</MenuItem>
                  <MenuItem value="CARD">Card</MenuItem>
                </Select>
              </FormControl>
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
              <Button 
                variant="contained" 
                color="primary" 
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Save'}
              </Button>
              <Button 
                variant="outlined" 
                color="secondary" 
                onClick={handleReset}
                disabled={loading}
              >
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
