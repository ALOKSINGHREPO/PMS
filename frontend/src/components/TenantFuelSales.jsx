import React, { useState } from 'react';
import { useFuelSales } from '../hooks/useTenantApi';
import { useTenantContext } from '../utils/tenantUtils';

// Material-UI imports
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Alert,
  Button,
  Grid
} from '@mui/material';

const TenantFuelSales = () => {
  const { sales, loading, error, fetchSales, recordSale } = useFuelSales();
  const { tenantId, branchId, tenant } = useTenantContext();
  const [showForm, setShowForm] = useState(false);

  const handleRecordSale = async () => {
    try {
      const sampleSale = {
        dispenserId: 1,
        staffId: 1,
        fuelTypeId: 1,
        quantity: 10.50,
        pricePerLiter: 95.50,
        paymentMethod: 'CASH'
      };

      await recordSale(sampleSale);
      alert('Sale recorded successfully!');
    } catch (err) {
      alert('Failed to record sale: ' + err.message);
    }
  };

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        Error loading fuel sales: {error}
      </Alert>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Tenant Info Header */}
      <Card sx={{ mb: 3, bgcolor: 'primary.50' }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Fuel Sales - {tenant?.displayName || 'Loading...'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Tenant ID: {tenantId} | Branch ID: {branchId}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Showing data for current tenant and branch only
          </Typography>
        </CardContent>
      </Card>

      {/* Actions */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item>
          <Button 
            variant="contained" 
            onClick={fetchSales}
            disabled={loading}
          >
            Refresh Data
          </Button>
        </Grid>
        <Grid item>
          <Button 
            variant="outlined" 
            onClick={handleRecordSale}
            disabled={loading}
          >
            Record Sample Sale
          </Button>
        </Grid>
      </Grid>

      {/* Sales Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Recent Fuel Sales
          </Typography>
          
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Quantity (L)</TableCell>
                    <TableCell>Price/L</TableCell>
                    <TableCell>Total Amount</TableCell>
                    <TableCell>Staff</TableCell>
                    <TableCell>Dispenser</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sales.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                          No fuel sales found for this tenant/branch
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    sales.map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell>
                          {new Date(sale.saleDate).toLocaleString()}
                        </TableCell>
                        <TableCell>{sale.quantity}</TableCell>
                        <TableCell>₹{sale.pricePerLiter}</TableCell>
                        <TableCell>
                          ₹{(sale.quantity * sale.pricePerLiter).toFixed(2)}
                        </TableCell>
                        <TableCell>{sale.staff?.name || 'N/A'}</TableCell>
                        <TableCell>{sale.dispenser?.name || 'N/A'}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Multi-Tenant Info */}
      <Alert severity="info" sx={{ mt: 3 }}>
        <Typography variant="body2">
          <strong>Multi-Tenant Feature:</strong> This component automatically filters data 
          based on the current user's tenant and branch. Users can only see and modify 
          data belonging to their tenant.
        </Typography>
      </Alert>
    </Box>
  );
};

export default TenantFuelSales;
