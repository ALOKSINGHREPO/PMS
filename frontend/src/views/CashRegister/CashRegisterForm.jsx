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
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';

const CashRegisterForm = () => {
  const [formData, setFormData] = useState({
    tenantId: 1,
    branchId: 1,
    staffId: 1,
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

  const [calculated, setCalculated] = useState({
    totalSales: 0,
    closingBalance: 0,
  });

  useEffect(() => {
    fetchTodayRegister();
  }, []);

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
    fetch(`${PMS_BL_URL}/api/cash-register/today?branchId=${formData.branchId}&staffId=${formData.staffId}`)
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

  const handleOpenRegister = () => {
    fetch(`${PMS_BL_URL}/api/cash-register/open`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    })
      .then(res => res.json())
      .then(data => {
        alert("Cash register opened successfully!");
        setFormData(data);
      })
      .catch(err => {
        console.error("Error opening register:", err);
        alert("Error opening register");
      });
  };

  const handleCloseRegister = () => {
    if (!formData.id) {
      alert("Please open register first");
      return;
    }

    fetch(`${PMS_BL_URL}/api/cash-register/${formData.id}/close`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    })
      .then(res => res.json())
      .then(data => {
        alert("Cash register closed successfully!");
        setFormData(data);
      })
      .catch(err => {
        console.error("Error closing register:", err);
        alert("Error closing register");
      });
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
                disabled={formData.id && formData.status === 'OPEN'}
              >
                Open Register
              </Button>
              <Button 
                variant="contained" 
                color="secondary" 
                onClick={handleCloseRegister}
                disabled={!formData.id || formData.status === 'CLOSED'}
              >
                Close Register
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </>
  );
};

export default CashRegisterForm;
