import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import axios from 'axios';
import { Card, CardContent, IconButton, Tooltip, Grid, Box, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';
import { DataGrid } from '@mui/x-data-grid';
import { FaEdit, FaTrash } from 'react-icons/fa';
import { PMS_BL_URL } from 'Constant';
import { useToast } from '../../../contexts/ToastContext.jsx';
import { useSystemProperties } from '../../../hooks/useSystemProperties.js';

const RoleList = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { properties } = useSystemProperties();
  const paginationModel = { page: 0, pageSize: properties.itemsPerPage || 10 };
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [rows, setRows] = useState([]);

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const res = await axios.get(`${PMS_BL_URL}/api/roles`);
      const data = res.data;
      const rawRows = Array.isArray(data) ? data : (data?.content || []);
      setRows(rawRows.map((row, i) => ({ ...row, id: row.id ?? i })));
    } catch (error) {
      console.error('Error fetching roles', error);
      setRows([]);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${PMS_BL_URL}/api/roles/${selectedId}`);
      await fetchRoles();
      showToast('Role deleted successfully', 'success');
      setOpen(false);
    } catch (error) {
      console.error('Error deleting role', error);
      showToast('Error deleting role', 'error');
    }
  };

  const roleColumns = [
    { field: 'name', headerName: 'Role Name', width: 200 },
    { field: 'description', headerName: 'Description', width: 300 },
    { field: 'isActive', headerName: 'Active', width: 100, renderCell: (params) => (params.value ? 'Yes' : 'No') },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Box display="flex" gap={1}>
          <Tooltip title="Edit Role" arrow>
            <IconButton color="success" onClick={() => navigate(`/settings/role/edit/${params.row.id}`)}>
              <FaEdit />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Role" arrow>
            <IconButton color="error" onClick={() => { setSelectedId(params.row.id); setOpen(true); }}>
              <FaTrash />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <>
      <Breadcrumb>
        <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Role Management
        </MuiTypography>
        <Button variant="contained" onClick={() => navigate('/settings/role/create')}>
          Add Role
        </Button>
      </Breadcrumb>
      <Card>
        <CardContent>
          <DataGrid
            rows={rows}
            columns={roleColumns}
            getRowId={(row) => row.id}
            initialState={{ pagination: { paginationModel } }}
            pageSizeOptions={[5, 10, 25]}
            autoHeight
            density="compact"
            className="data-grid-compact"
          />
        </CardContent>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>Are you sure you want to delete this role?</DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleDelete} color="error">
            Yes, Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default RoleList;
