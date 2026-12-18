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

export default function TankTransactionList() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${PMS_BL_URL}/api/tank-transactions`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setTransactions(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching transactions:", err);
      showToast('Failed to fetch transactions', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${PMS_BL_URL}/api/tank-transactions/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (res.ok) {
        showToast('Transaction deleted successfully', 'success');
        fetchTransactions();
      } else {
        showToast('Failed to delete transaction', 'error');
      }
    } catch (err) {
      console.error("Error deleting transaction:", err);
      showToast('Failed to delete transaction', 'error');
    }
  };

  const filteredTransactions = transactions.filter(tx => 
    tx.tankId?.toString().includes(searchTerm) ||
    tx.transactionType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.remarks?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'transactionDate', headerName: 'Date', width: 180, type: 'dateTime' },
    { field: 'tankId', headerName: 'Tank ID', width: 100 },
    {
      field: 'transactionType',
      headerName: 'Type',
      width: 130,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={params.value === 'FILLING' ? 'success' : params.value === 'SALE' ? 'error' : 'warning'}
          size="small"
        />
      ),
    },
    { field: 'quantity', headerName: 'Quantity (L)', width: 130, type: 'number' },
    { field: 'remarks', headerName: 'Remarks', width: 200, flex: 1 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      renderCell: (params) => (
        <Box>
          <Tooltip title="Edit">
            <IconButton
              component={Link}
              to={`/fuel/tank-transactions/${params.row.id}`}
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
        <Typography variant="subtitle2" color="primary" className="link-breadcrumb">
          Tank Transactions
        </Typography>
      </Breadcrumb>

      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4">Tank Transactions</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              component={Link}
              to="/fuel/tank-transactions/create"
            >
              Add Transaction
            </Button>
          </Box>

          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              placeholder="Search by tank, type, or remarks..."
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
              rows={filteredTransactions}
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
