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
import { PMS_BL_URL } from "Constant";
import MuiTypography from "@mui/material/Typography";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import Breadcrumb from "component/Breadcrumb";

const TankLevelReport = () => {
  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();
  
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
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
      const response = await fetch(`${PMS_BL_URL}/api/reports/tank-levels?branchId=${selectedBranch.id}&startDate=${startDate}&endDate=${endDate}`, {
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
          Tank Level Reports
        </MuiTypography>
      </Breadcrumb>

      <Card>
        <CardHeader title="Tank Level Report" />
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
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Start Date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="End Date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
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
                {report.tankLevels && report.tankLevels.length > 0 ? (
                  <Grid item xs={12}>
                    <Typography variant="h6" gutterBottom>Tank Level History</Typography>
                    <TableContainer component={Paper} variant="outlined">
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Date</TableCell>
                            <TableCell>Tank</TableCell>
                            <TableCell align="right">Opening (L)</TableCell>
                            <TableCell align="right">Filling (L)</TableCell>
                            <TableCell align="right">Sales (L)</TableCell>
                            <TableCell align="right">Closing (L)</TableCell>
                            <TableCell align="right">Capacity (L)</TableCell>
                            <TableCell align="right">Fill %</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {report.tankLevels.map((row, index) => (
                            <TableRow key={index}>
                              <TableCell>{new Date(row.date).toLocaleDateString()}</TableCell>
                              <TableCell>{row.tankName || row.tank}</TableCell>
                              <TableCell align="right">{row.openingLevel?.toFixed(2) || '0.00'}</TableCell>
                              <TableCell align="right" sx={{ color: 'success.main' }}>
                                +{row.filling?.toFixed(2) || '0.00'}
                              </TableCell>
                              <TableCell align="right" sx={{ color: 'error.main' }}>
                                -{row.sales?.toFixed(2) || '0.00'}
                              </TableCell>
                              <TableCell align="right">{row.closingLevel?.toFixed(2) || '0.00'}</TableCell>
                              <TableCell align="right">{row.capacity?.toFixed(2) || '0.00'}</TableCell>
                              <TableCell align="right">
                                {((row.closingLevel / row.capacity) * 100).toFixed(1)}%
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Grid>
                ) : (
                  <Grid item xs={12}>
                    <Alert severity="info">No tank level data found for the selected period.</Alert>
                  </Grid>
                )}

                {report.summary && (
                  <Grid item xs={12}>
                    <Typography variant="h6" gutterBottom>Summary</Typography>
                    <TableContainer component={Paper} variant="outlined">
                      <Table size="small">
                        <TableBody>
                          <TableRow>
                            <TableCell>Total Filling</TableCell>
                            <TableCell align="right" sx={{ color: 'success.main' }}>
                              +{report.summary.totalFilling?.toFixed(2) || '0.00'} L
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Total Sales</TableCell>
                            <TableCell align="right" sx={{ color: 'error.main' }}>
                              -{report.summary.totalSales?.toFixed(2) || '0.00'} L
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Average Fill Level</TableCell>
                            <TableCell align="right">
                              {report.summary.averageFillLevel?.toFixed(1) || '0.0'}%
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Grid>
                )}
              </Grid>
            </>
          )}
        </CardContent>
      </Card>
    </>
  );
};

export default TankLevelReport;
