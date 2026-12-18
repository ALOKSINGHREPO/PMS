import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  TextField,
  InputAdornment,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import { PMS_BL_URL } from 'Constant';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

export default function ProductStockList() {
  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();
  const [ledger, setLedger] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchLedger();
  }, [selectedBranch]);

  const fetchLedger = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${PMS_BL_URL}/api/stock-management`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setLedger(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching ledger:", err);
      showToast('Failed to fetch stock ledger', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this ledger entry?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${PMS_BL_URL}/api/stock-ledger/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (res.ok) {
        showToast('Ledger entry deleted successfully', 'success');
        fetchLedger();
      } else {
        showToast('Failed to delete ledger entry', 'error');
      }
    } catch (err) {
      console.error("Error deleting ledger entry:", err);
      showToast('Failed to delete ledger entry', 'error');
    }
  };

  const filteredLedger = ledger.filter(entry => 
    entry.productId?.toString().includes(searchTerm) ||
    entry.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.transactionType?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { field: 'productName', headerName: 'Product Name', width: 200 },
    {
      field: 'transactionType',
      headerName: 'Type',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={
            params.value === 'PURCHASE' ? 'success' :
            params.value === 'SALE' ? 'error' : 'warning'
          }
          size="small"
        />
      ),
    },
    { field: 'inQuantity', headerName: 'In Qty', width: 100, type: 'number' },
    { field: 'outQuantity', headerName: 'Out Qty', width: 100, type: 'number' },
    { field: 'balance', headerName: 'Balance', width: 100, type: 'number' },
    { field: 'unitPrice', headerName: 'Unit Price (₹)', width: 120, type: 'number' },
    { field: 'referenceNo', headerName: 'Ref No', width: 120 },
    {
      field: 'transactionTime',
      headerName: 'Date',
      width: 180,
      renderCell: (params) => (
        params.value ? new Date(params.value).toLocaleString() : '-'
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
              to={`/stock/product-stock/edit/${params.row.ledgerId}`}
              size="small"
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton
              onClick={() => handleDelete(params.row.ledgerId)}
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
        <Typography component="a" href="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </Typography>
        <Typography variant="subtitle2" color="primary" className="link-breadcrumb">
          Product Stock Ledger
        </Typography>
      </Breadcrumb>

      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4">Product Stock Ledger</Typography>
            <Button
              variant="contained"
              component={Link}
              to="/stock/product-stock/add"
            >
              Add Entry
            </Button>
          </Box>

          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              placeholder="Search by product, type, or reference..."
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
              rows={filteredLedger}
              columns={columns}
              loading={loading}
              pageSize={10}
              rowsPerPageOptions={[10, 25, 50]}
              disableSelectionOnClick
              getRowId={(row) => row.ledgerId}
            />
          </Box>
        </CardContent>
      </Card>
    </>
  );
}
