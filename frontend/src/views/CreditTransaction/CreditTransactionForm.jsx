import React, { useState, useEffect } from "react";
import { Link, useNavigate } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardContent,
  TextField,
  MenuItem,
  Button,
  Grid,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Select,
  InputLabel,
  FormControl,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import MuiTypography from '@mui/material/Typography';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

const CreditTransactionForm = () => {
  const navigate = useNavigate();
  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();
  
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    tenantId: user?.tenantId || '',
    branchId: selectedBranch?.id || '',
    customerId: '',
    transactionType: 'PAYMENT',
    transactionDate: new Date().toISOString().slice(0, 16),
    amount: '',
    balanceBefore: 0,
    balanceAfter: 0,
    paymentMode: 'CASH',
    referenceNumber: '',
    remarks: '',
    createdBy: user?.id || '',
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch(`${PMS_BL_URL}/api/credit-customers`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
      .then(res => res.json())
      .then(data => setCustomers(Array.isArray(data) ? data : []))
      .catch(err => console.error("Error fetching customers:", err));
  }, []);

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      tenantId: user?.tenantId || prev.tenantId,
      branchId: selectedBranch?.id || prev.branchId,
      createdBy: user?.id || prev.createdBy,
    }));
  }, [user, selectedBranch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSave = async () => {
    if (!selectedBranch?.id) {
      setError('Please select a branch from the dropdown before recording a transaction.');
      return;
    }

    setLoading(true);
    setError(null);

    const endpoint = formData.transactionType === 'SALE' 
      ? '/sale' 
      : formData.transactionType === 'PAYMENT' 
      ? '/payment' 
      : '/adjustment';

    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${PMS_BL_URL}/api/credit-transactions${endpoint}`, {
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
        throw new Error(`Failed to save transaction: ${errorText}`);
      }

      showToast("Transaction recorded successfully!", 'success');
      handleReset();
    } catch (err) {
      console.error("Error saving transaction:", err);
      setError(err.message);
      showToast("Error recording transaction", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      tenantId: user?.tenantId || '',
      branchId: selectedBranch?.id || '',
      customerId: '',
      transactionType: 'PAYMENT',
      transactionDate: new Date().toISOString().slice(0, 16),
      amount: '',
      balanceBefore: 0,
      balanceAfter: 0,
      paymentMode: 'CASH',
      referenceNumber: '',
      remarks: '',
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
          Credit Transactions
        </MuiTypography>
      </Breadcrumb>

      <Card>
        <CardHeader title="Record Credit Transaction" />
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
                <InputLabel>Select Customer</InputLabel>
                <Select
                  name="customerId"
                  value={formData.customerId}
                  onChange={handleChange}
                  label="Select Customer"
                >
                  <MenuItem value="">Select Customer</MenuItem>
                  {customers.map((customer) => (
                    <MenuItem key={customer.id} value={customer.id}>
                      {customer.customerName} - {customer.customerCode}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Transaction Type</InputLabel>
                <Select
                  name="transactionType"
                  value={formData.transactionType}
                  onChange={handleChange}
                  label="Transaction Type"
                >
                  <MenuItem value="SALE">Sale</MenuItem>
                  <MenuItem value="PAYMENT">Payment</MenuItem>
                  <MenuItem value="ADJUSTMENT">Adjustment</MenuItem>
                </Select>
              </FormControl>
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
                value={formData.transactionDate}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                required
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

export default CreditTransactionForm;
