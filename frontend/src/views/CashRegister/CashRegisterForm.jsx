import React, { useState, useEffect } from "react";
import { Link } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardContent,
  TextField,
  Button,
  Grid,
  Typography,
  Divider,
  Box,
  Alert,
  CircularProgress,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import MuiTypography from '@mui/material/Typography';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

const CashRegisterForm = () => {
  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState({
    tenantId: user?.tenantId || '',
    branchId: selectedBranch?.id || '',
    staffId: user?.id || '',
    registerDate: new Date().toISOString().split('T')[0],
    openingBalance: 0,
    cashSales: 0,
    cardSales: 0,
    upiSales: 0,
    creditSales: 0,
    expenses: 0,
    variance: 0,
    remarks: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [calculated, setCalculated] = useState({
    totalSales: 0,
    closingBalance: 0,
  });

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      tenantId: user?.tenantId || prev.tenantId,
      branchId: selectedBranch?.id || prev.branchId,
      staffId: user?.id || prev.staffId,
    }));
  }, [user, selectedBranch]);

  useEffect(() => {
    if (selectedBranch?.id) {
      fetchTodayRegister();
    }
  }, [selectedBranch]);

  useEffect(() => {
    const totalSales = parseFloat(formData.cashSales || 0) + 
                      parseFloat(formData.cardSales || 0) + 
                      parseFloat(formData.upiSales || 0);
    
    const closingBalance = parseFloat(formData.openingBalance || 0) + 
                          parseFloat(formData.cashSales || 0) - 
                          parseFloat(formData.expenses || 0);

    setCalculated({ totalSales, closingBalance });
  }, [formData]);

  const fetchTodayRegister = () => {
    const token = localStorage.getItem('token');
    fetch(`${PMS_BL_URL}/api/cash-register/today?branchId=${formData.branchId}&staffId=${formData.staffId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
      .then(res => res.json())
      .then(data => {
        if (data) {
          setFormData(data);
        }
      })
      .catch(err => console.error("Error fetching register:", err));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleOpenRegister = async () => {
    if (!selectedBranch?.id) {
      setError('Please select a branch from the dropdown before opening register.');
      return;
    }

    setLoading(true);
    setError(null);

    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${PMS_BL_URL}/api/cash-register/open`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          tenantId: user?.tenantId,
          branchId: selectedBranch?.id,
          staffId: user?.id,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to open register: ${errorText}`);
      }

      const data = await response.json();
      showToast("Cash register opened successfully!", 'success');
      setFormData(data);
    } catch (err) {
      console.error("Error opening register:", err);
      setError(err.message);
      showToast("Error opening register", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseRegister = async () => {
    if (!formData.id) {
      setError("Please open register first");
      return;
    }

    setLoading(true);
    setError(null);

    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${PMS_BL_URL}/api/cash-register/${formData.id}/close`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to close register: ${errorText}`);
      }

      const data = await response.json();
      showToast("Cash register closed successfully!", 'success');
      setFormData(data);
    } catch (err) {
      console.error("Error closing register:", err);
      setError(err.message);
      showToast("Error closing register", 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Breadcrumb>
        <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Cash Register
        </MuiTypography>
      </Breadcrumb>

      <Card>
        <CardHeader title="Daily Cash Register" />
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

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Opening Balance (₹)"
                name="openingBalance"
                type="number"
                value={formData.openingBalance}
                onChange={handleChange}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Register Date"
                name="registerDate"
                type="date"
                value={formData.registerDate}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12}>
              <Divider><Typography variant="h6">Sales by Payment Mode</Typography></Divider>
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Cash Sales (₹)"
                name="cashSales"
                type="number"
                value={formData.cashSales}
                onChange={handleChange}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Card Sales (₹)"
                name="cardSales"
                type="number"
                value={formData.cardSales}
                onChange={handleChange}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="UPI Sales (₹)"
                name="upiSales"
                type="number"
                value={formData.upiSales}
                onChange={handleChange}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Credit Sales (₹)"
                name="creditSales"
                type="number"
                value={formData.creditSales}
                onChange={handleChange}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Expenses (₹)"
                name="expenses"
                type="number"
                value={formData.expenses}
                onChange={handleChange}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Variance (₹)"
                name="variance"
                type="number"
                value={formData.variance}
                onChange={handleChange}
                inputProps={{ step: 0.01 }}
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

            <Grid item xs={12}>
              <Divider><Typography variant="h6">Summary</Typography></Divider>
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="h6" color="primary">
                Total Sales: ₹{calculated.totalSales.toFixed(2)}
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="h6" color="secondary">
                Closing Balance: ₹{calculated.closingBalance.toFixed(2)}
              </Typography>
            </Grid>

            <Grid item xs={12} display="flex" justifyContent="space-between">
              <Button 
                variant="contained" 
                color="primary" 
                onClick={handleOpenRegister}
                disabled={loading || (formData.id && formData.status === 'OPEN')}
              >
                {loading ? <CircularProgress size={24} /> : 'Open Register'}
              </Button>
              <Button 
                variant="contained" 
                color="secondary" 
                onClick={handleCloseRegister}
                disabled={loading || (!formData.id || formData.status === 'CLOSED')}
              >
                {loading ? <CircularProgress size={24} /> : 'Close Register'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </>
  );
};

export default CashRegisterForm;
