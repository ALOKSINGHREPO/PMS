import React, { useEffect, useState } from "react";
import { Link } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  TextField,
  MenuItem,
  Button,
  Grid,
  Box,
  Alert,
  CircularProgress,
} from "@mui/material";
import axios from "axios";
import { PMS_BL_URL } from 'Constant';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

export default function StockLedger() {
  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();
  const [ledger, setLedger] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    productId: "",
    transactionType: "",
    referenceNo: "",
  });

  useEffect(() => {
    if (selectedBranch?.id) {
      fetchLedger();
    }
  }, [selectedBranch]);

  const fetchLedger = async () => {
    if (!selectedBranch?.id) {
      setError('Please select a branch from the dropdown before viewing stock ledger.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${PMS_BL_URL}/api/stock-ledger`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        params: filters
      });
      setLedger(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching ledger", error);
      setError('Failed to fetch stock ledger');
      showToast('Failed to fetch stock ledger', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const resetFilters = () => {
    setFilters({
      productId: "",
      transactionType: "",
      referenceNo: "",
    });
    fetchLedger();
  };

  return (
    <>
      <Breadcrumb>
        <Typography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </Typography>
        <Typography variant="subtitle2" color="primary" className="link-breadcrumb">
          Stock Report
        </Typography>
      </Breadcrumb>

      <Card>
        <CardHeader title="Stock Ledger Report" />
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

          {/* Filter Section */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={3}>
              <TextField
                label="Product ID"
                name="productId"
                value={filters.productId}
                onChange={handleFilterChange}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                select
                label="Transaction Type"
                name="transactionType"
                value={filters.transactionType}
                onChange={handleFilterChange}
                fullWidth
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="PURCHASE">Purchase</MenuItem>
                <MenuItem value="SALE">Sale</MenuItem>
                <MenuItem value="ADJUSTMENT">Adjustment</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                label="Reference No"
                name="referenceNo"
                value={filters.referenceNo}
                onChange={handleFilterChange}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <Button 
                variant="contained" 
                color="primary" 
                onClick={fetchLedger}
                disabled={loading}
                fullWidth
                sx={{ height: '56px' }}
              >
                {loading ? <CircularProgress size={24} /> : 'Apply Filters'}
              </Button>
            </Grid>
          </Grid>

          {/* Ledger Table */}
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell><strong>Ledger ID</strong></TableCell>
                  <TableCell><strong>Product ID</strong></TableCell>
                  <TableCell><strong>Product Name</strong></TableCell>
                  <TableCell><strong>Type</strong></TableCell>
                  <TableCell align="right"><strong>In Qty</strong></TableCell>
                  <TableCell align="right"><strong>Out Qty</strong></TableCell>
                  <TableCell align="right"><strong>Balance</strong></TableCell>
                  <TableCell align="right"><strong>Unit Price</strong></TableCell>
                  <TableCell><strong>Reference No</strong></TableCell>
                  <TableCell><strong>Transaction Time</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={10} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : ledger.length > 0 ? (
                  ledger.map((row) => (
                    <TableRow key={row.ledgerId}>
                      <TableCell>{row.ledgerId}</TableCell>
                      <TableCell>{row.productId}</TableCell>
                      <TableCell>{row.productName}</TableCell>
                      <TableCell>{row.transactionType}</TableCell>
                      <TableCell align="right">{row.inQuantity || 0}</TableCell>
                      <TableCell align="right">{row.outQuantity || 0}</TableCell>
                      <TableCell align="right">{row.balance || 0}</TableCell>
                      <TableCell align="right">₹{row.unitPrice || 0}</TableCell>
                      <TableCell>{row.referenceNo}</TableCell>
                      <TableCell>
                        {row.transactionTime ? new Date(row.transactionTime).toLocaleString() : '-'}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={10} align="center">
                      <Typography variant="body2" color="textSecondary">
                        No records found
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </>
  );
}
