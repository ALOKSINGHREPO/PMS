import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  TextField,
  InputAdornment,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import { PMS_BL_URL } from 'Constant';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

export default function FuelSaleList() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [fuelSales, setFuelSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchFuelSales();
  }, []);

  const fetchFuelSales = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${PMS_BL_URL}/api/fuel-sales`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setFuelSales(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching fuel sales:", err);
      showToast('Failed to fetch fuel sales', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this fuel sale?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${PMS_BL_URL}/api/fuel-sales/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (res.ok) {
        showToast('Fuel sale deleted successfully', 'success');
        fetchFuelSales();
      } else {
        showToast('Failed to delete fuel sale', 'error');
      }
    } catch (err) {
      console.error("Error deleting fuel sale:", err);
      showToast('Failed to delete fuel sale', 'error');
    }
  };

  const filteredSales = fuelSales.filter(sale => 
    sale.nozzleId?.toString().includes(searchTerm) ||
    sale.fuelType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.staffId?.toString().includes(searchTerm)
  );

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'saleDate', headerName: 'Sale Date', width: 180, type: 'dateTime' },
    { field: 'nozzleId', headerName: 'Nozzle ID', width: 100 },
    { field: 'fuelType', headerName: 'Fuel Type', width: 120 },
    { field: 'quantity', headerName: 'Quantity (L)', width: 120, type: 'number' },
    { field: 'pricePerLiter', headerName: 'Price/L (₹)', width: 120, type: 'number' },
    { field: 'totalAmount', headerName: 'Total (₹)', width: 120, type: 'number' },
    { field: 'openingStock', headerName: 'Opening (L)', width: 120, type: 'number' },
    { field: 'closingStock', headerName: 'Closing (L)', width: 120, type: 'number' },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      renderCell: (params) => (
        <Box>
          <Tooltip title="Edit">
            <IconButton
              component={Link}
              to={`/sale/fuel/fuel-sale/${params.row.id}`}
              size="small"
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton
              onClick={() => handleDelete(params.row.id)}
              size="small"
              color="error"
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <>
      <Breadcrumb>
        <Typography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </Typography>
        <Typography component={Link} to="/sale/fuel/fuel-sale" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Fuel Sales
        </Typography>
        <Typography variant="subtitle2" color="primary" className="link-breadcrumb">
          History
        </Typography>
      </Breadcrumb>

      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4">Fuel Sales History</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              component={Link}
              to="/sale/fuel/fuel-sale"
            >
              New Sale
            </Button>
          </Box>

          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              placeholder="Search by nozzle, fuel type, or staff..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          <Box sx={{ height: 500, width: '100%' }}>
            <DataGrid
              rows={filteredSales}
              columns={columns}
              loading={loading}
              pageSize={10}
              rowsPerPageOptions={[10, 25, 50]}
              disableSelectionOnClick
            />
          </Box>
        </CardContent>
      </Card>
    </>
  );
}
