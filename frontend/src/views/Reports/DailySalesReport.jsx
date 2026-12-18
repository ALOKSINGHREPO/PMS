import React, { useState } from "react";
import { Link } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardContent,
  TextField,
  Button,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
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

const DailySalesReport = () => {
  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();
  
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchReport = async () => {
    if (!selectedBranch?.id) {
      setError('Please select a branch from the dropdown before generating report.');
      return;
    }

    setLoading(true);
    setError(null);

    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${PMS_BL_URL}/api/reports/daily-sales?branchId=${selectedBranch.id}&date=${reportDate}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch report: ${errorText}`);
      }

      const data = await response.json();
      setReport(data);
      showToast("Report generated successfully!", 'success');
    } catch (err) {
      console.error("Error fetching report:", err);
      setError(err.message);
      showToast("Failed to generate report", 'error');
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
          Daily Sales Report
        </MuiTypography>
      </Breadcrumb>

      <Card>
        <CardHeader title="Daily Sales Report" />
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

          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Report Date"
                type="date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Button 
                variant="contained" 
                color="primary" 
                onClick={fetchReport}
                disabled={loading}
                fullWidth
                sx={{ height: '56px' }}
              >
                {loading ? <CircularProgress size={24} /> : 'Generate Report'}
              </Button>
            </Grid>
          </Grid>

          {report && (
            <>
              <Divider sx={{ my: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>Fuel Sales</Typography>
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableBody>
                        <TableRow>
                          <TableCell>Total Quantity</TableCell>
                          <TableCell align="right">{report.totalFuelQuantity || 0} L</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Total Amount</TableCell>
                          <TableCell align="right">₹{report.totalFuelAmount?.toFixed(2) || '0.00'}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>Product Sales</Typography>
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableBody>
                        <TableRow>
                          <TableCell>Total Quantity</TableCell>
                          <TableCell align="right">{report.totalProductQuantity || 0} Items</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Total Amount</TableCell>
                          <TableCell align="right">₹{report.totalProductAmount?.toFixed(2) || '0.00'}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>Payment Mode Breakdown</Typography>
                  <TableContainer component={Paper} variant="outlined">
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Payment Mode</TableCell>
                          <TableCell align="right">Amount</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow>
                          <TableCell>Cash</TableCell>
                          <TableCell align="right">₹{report.cashSales?.toFixed(2) || '0.00'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Card</TableCell>
                          <TableCell align="right">₹{report.cardSales?.toFixed(2) || '0.00'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>UPI</TableCell>
                          <TableCell align="right">₹{report.upiSales?.toFixed(2) || '0.00'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Credit</TableCell>
                          <TableCell align="right">₹{report.creditSales?.toFixed(2) || '0.00'}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>Summary</Typography>
                  <TableContainer component={Paper} variant="outlined">
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell><strong>Total Sales</strong></TableCell>
                          <TableCell align="right"><strong>₹{report.totalSales?.toFixed(2) || '0.00'}</strong></TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Total Expenses</TableCell>
                          <TableCell align="right" sx={{ color: 'error.main' }}>
                            ₹{report.totalExpenses?.toFixed(2) || '0.00'}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell><strong>Net Amount</strong></TableCell>
                          <TableCell align="right" sx={{ color: 'success.main' }}>
                            <strong>₹{report.netAmount?.toFixed(2) || '0.00'}</strong>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>
              </Grid>
            </>
          )}
        </CardContent>
      </Card>
    </>
  );
};

export default DailySalesReport;
