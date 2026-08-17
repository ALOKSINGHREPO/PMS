import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import axios from 'axios';
import { Card, CardContent, IconButton, Tooltip, Box, Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { FaEdit, FaTrash } from 'react-icons/fa';
import { PMS_BL_URL } from 'Constant';

const UserList = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [actionType, setActionType] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [rows, setRows] = useState([]);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  const hideToast = () => {
    setToast((prev) => ({ ...prev, open: false }));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${PMS_BL_URL}/api/users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = res.data;
      const rawRows = Array.isArray(data) ? data : (data?.content || []);
      const mappedRows = rawRows.map((row, i) => ({
        ...row,
        id: row.id ?? i,
        role: typeof row.role === 'object' ? row.role.name : String(row.role),
      }));
      setRows(mappedRows);
    } catch (error) {
      setRows([]);
    }
  };

  const handleOpen = (id, type) => {
    setSelectedId(id);
    setActionType(type);
    setOpen(true);
  };

  const handleClose = () => setOpen(false);

  const handleConfirm = async () => {
    if (actionType === 'update') {
      navigate(`/settings/user/edit/${selectedId}`);
    } else if (actionType === 'delete') {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`${PMS_BL_URL}/api/users/${selectedId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        await fetchUsers();
        showToast('User deleted successfully', 'success');
      } catch (error) {
        console.error('Error deleting user', error);
        showToast('Error deleting user', 'error');
      }
    }
    setOpen(false);
  };

  const userColumns = [
    { field: 'username', headerName: 'Username', width: 150 },
    { field: 'fullName', headerName: 'Full Name', width: 180 },
    { field: 'email', headerName: 'Email', width: 200 },
    { field: 'role', headerName: 'Role', width: 150 },
    { 
      field: 'tenant', 
      headerName: 'Tenant', 
      width: 150,
      renderCell: (params) => params.row.tenant?.name || '-'
    },
    { 
      field: 'branch', 
      headerName: 'Branch', 
      width: 150,
      renderCell: (params) => params.row.branch?.branchName || '-'
    },
    { field: 'isActive', headerName: 'Active', width: 100, renderCell: (params) => (params.value ? 'Yes' : 'No') },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Box display="flex" gap={1}>
          <Tooltip title="Edit User" arrow>
            <IconButton color="success" onClick={() => handleOpen(params.row.id, 'update')}>
              <FaEdit />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete User" arrow>
            <IconButton color="error" onClick={() => handleOpen(params.row.id, 'delete')}>
              <FaTrash />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-start', alignItems: 'center', gap: 2 }}>
        <Typography variant="h4">User Management</Typography>
        <Button variant="contained" onClick={() => navigate('/settings/user/create')}>
          Add User
        </Button>
      </Box>
      <Card>
        <CardContent>
          <DataGrid
            rows={rows}
            columns={userColumns}
            getRowId={(row) => row.id}
            initialState={{ pagination: { paginationModel } }}
            pageSizeOptions={[5, 10, 25]}
            autoHeight
            density="compact"
            className="data-grid-compact"
          />
        </CardContent>
      </Card>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Confirm {actionType === 'update' ? 'Update' : 'Delete'}</DialogTitle>
        <DialogContent>Are you sure you want to {actionType} this user?</DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleConfirm} color={actionType === 'delete' ? 'error' : 'primary'}>
            Yes, {actionType}
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={hideToast}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={hideToast} severity={toast.severity} sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default UserList;
