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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import { PMS_BL_URL } from 'Constant';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

export default function ProductList() {
  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, productId: null });

  useEffect(() => {
    fetchProducts();
  }, [selectedBranch]);

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('token');
      const tenantId = user?.tenantId || 1;
      const branchId = selectedBranch?.id || 1;
      
      const res = await fetch(`${PMS_BL_URL}/api/products?tenantId=${tenantId}&branchId=${branchId}&status=ACTIVE`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching products:", err);
      showToast('Failed to fetch products', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (productId) => {
    setDeleteDialog({ open: false, productId: null });
    
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${PMS_BL_URL}/api/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (res.ok) {
        showToast('Product deleted successfully', 'success');
        fetchProducts();
      } else {
        showToast('Failed to delete product', 'error');
      }
    } catch (err) {
      console.error("Error deleting product:", err);
      showToast('Failed to delete product', 'error');
    }
  };

  const filteredProducts = products.filter(product => 
    product.productCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { field: 'productCode', headerName: 'Product Code', width: 150 },
    { field: 'productName', headerName: 'Product Name', width: 200 },
    { field: 'category', headerName: 'Category', width: 120 },
    { field: 'unitOfMeasure', headerName: 'Unit', width: 100 },
    { field: 'unitPrice', headerName: 'Price (₹)', width: 120, type: 'number' },
    { field: 'taxRate', headerName: 'Tax (%)', width: 100, type: 'number' },
    { field:  'currentStock',  headerName: 'Current Stock', width: 150, type: 'number'},
    { field: 'reorderLevel', headerName: 'Reorder Level', width: 120, type: 'number' },
    {
      field: 'status',
      headerName: 'Status',
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={params.value === 'ACTIVE' ? 'success' : 'default'}
          size="small"
        />
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      renderCell: (params) => (
        <Box>
          <Tooltip title="Edit">
            <IconButton
              component={Link}
              to={`/product/edit/${params.row.productId}`}
              size="small"
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton
              onClick={() => setDeleteDialog({ open: true, productId: params.row.productId })}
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
        <Typography variant="subtitle2" color="primary" className="link-breadcrumb">
          Products
        </Typography>
      </Breadcrumb>

      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4">Products</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              component={Link}
              to="/product/create"
            >
              Add Product
            </Button>
          </Box>

          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              placeholder="Search by code, name, or category..."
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
              rows={filteredProducts}
              columns={columns}
              loading={loading}
              pageSize={10}
              rowsPerPageOptions={[10, 25, 50]}
              disableSelectionOnClick
              getRowId={(row) => row.productId}
            />
          </Box>
        </CardContent>
      </Card>

      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, productId: null })}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this product?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, productId: null })}>Cancel</Button>
          <Button onClick={() => handleDelete(deleteDialog.productId)} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
