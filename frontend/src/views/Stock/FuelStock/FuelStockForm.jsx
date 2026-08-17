import React, { useEffect, useState } from "react";
import {
  Container,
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
} from "@mui/material";
import axios from "axios";
import { PMS_BL_URL } from 'Constant';

export default function StockLedger() {
  const [ledger, setLedger] = useState([]);
  const [filters, setFilters] = useState({
    productId: "",
    transactionType: "",
    referenceNo: "",
  });

  useEffect(() => {
    fetchLedger();
  }, []);

  const fetchLedger = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${PMS_BL_URL}/api/stock-management`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        params: filters
      });
      setLedger(response.data);
    } catch (error) {
      console.error("Error fetching ledger", error);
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
    <Container maxWidth="lg" sx={{ mt: 3 }}>
      <Card>
        <CardHeader
          title="Stock Ledger"
          subheader="View all purchase, sale and adjustment transactions"
        />
        <CardContent>
          {/* Filter Section */}
          <Grid container spacing={2} sx={{ mb: 2 }}>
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
            <Grid item xs={12} sm={3} sx={{ display: "flex", alignItems: "center" }}>
              <Button variant="contained" color="primary" onClick={fetchLedger} sx={{ mr: 1 }}>
                Apply
              </Button>
              <Button variant="outlined" color="secondary" onClick={resetFilters}>
                Reset
              </Button>
            </Grid>
          </Grid>

          {/* Ledger Table */}
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell><strong>Ledger ID</strong></TableCell>
                  <TableCell><strong>Product ID</strong></TableCell>
                  <TableCell><strong>Type</strong></TableCell>
                  <TableCell><strong>Quantity</strong></TableCell>
                  <TableCell><strong>Unit Price</strong></TableCell>
                  <TableCell><strong>Reference No</strong></TableCell>
                  <TableCell><strong>Remarks</strong></TableCell>
                  <TableCell><strong>Transaction Time</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {ledger.length > 0 ? (
                  ledger.map((row) => (
                    <TableRow key={row.ledgerId}>
                      <TableCell>{row.ledgerId}</TableCell>
                      <TableCell>{row.productId}</TableCell>
                      <TableCell>{row.transactionType}</TableCell>
                      <TableCell>{row.quantity}</TableCell>
                      <TableCell>{row.unitPrice}</TableCell>
                      <TableCell>{row.referenceNo}</TableCell>
                      <TableCell>{row.remarks}</TableCell>
                      <TableCell>
                        {new Date(row.transactionTime).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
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
    </Container>
  );
}
