import React, { useState, useEffect } from "react";
import { Link } from 'react-router-dom';
import {
  Card,
  CardContent,
  IconButton,
  Tooltip,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  LinearProgress,
  Chip,
  Typography,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import { DataGrid } from '@mui/x-data-grid';
import Paper from '@mui/material/Paper';
import { gridSpacing } from 'config.js';
import { FaEdit, FaTrash } from "react-icons/fa";
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';
import axios from 'axios';
import { useAuth } from '../../../contexts/AuthContext.jsx';

const FuelTankList = () => {
  const { selectedBranch } = useAuth();
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const paginationModel = { page: 0, pageSize: 10 };

  useEffect(() => {
    fetchTanks();
  }, [selectedBranch]);

  const fetchTanks = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = {};
      if (selectedBranch?.id) {
        params.branchId = selectedBranch.id;
      }
      const res = await axios.get(`${PMS_BL_URL}/api/tank`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        params,
      });
      const data = res.data;
      const rawRows = Array.isArray(data) ? data : [];
      setRows(rawRows.map((row, i) => ({ ...row, id: row.id ?? i })));
    } catch (error) {
      console.error("Error fetching tanks", error);
      setRows([]);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case true: return 'success';
      case false: return 'default';
      default: return 'default';
    }
  };

  const handleOpen = (id) => {
    setSelectedId(id);
    setOpen(true);
  };

  const handleClose = () => setOpen(false);

  const handleConfirm = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${PMS_BL_URL}/api/tank/${selectedId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      await fetchTanks();
      setOpen(false);
    } catch (error) {
      console.error("Error deleting tank", error);
    }
  };

  const getFillPercentage = (current, capacity) => {
    if (!capacity || capacity === 0) return 0;
    const percentage = (current / capacity) * 100;
    return Math.min(Math.max(percentage, 0), 100);
  };

  const getFillColor = (percentage) => {
    if (percentage >= 70) return 'success';
    if (percentage >= 40) return 'primary';
    if (percentage >= 20) return 'warning';
    return 'error';
  };

  const getUnit = (tank) => tank.fuelType?.unit || 'L';

  const tankColumns = [
    { field: 'tankName', headerName: 'Tank Name', width: 150 },
    {
      field: 'capacity',
      headerName: 'Capacity',
      width: 130,
      valueGetter: (value, row) => `${value ?? 0} ${getUnit(row)}`,
    },
    {
      field: 'currentLevel',
      headerName: 'Current Level',
      width: 145,
      valueGetter: (value, row) => `${value ?? 0} ${getUnit(row)}`,
    },
    {
      field: 'minimumLevel',
      headerName: 'Minimum Level',
      width: 145,
      valueGetter: (value, row) => `${value ?? 0} ${getUnit(row)}`,
    },
    { 
      field: 'fillLevel', 
      headerName: 'Fill Level', 
      width: 200,
      renderCell: (params) => {
        const percentage = getFillPercentage(params.row.currentLevel, params.row.capacity);
        return (
          <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ flexGrow: 1 }}>
              <LinearProgress 
                variant="determinate" 
                value={percentage} 
                color={getFillColor(percentage)}
                sx={{ height: 12, borderRadius: 6 }}
              />
            </Box>
            <Typography variant="body2" sx={{ minWidth: 45, textAlign: 'right' }}>
              {percentage.toFixed(0)}%
            </Typography>
          </Box>
        );
      }
    },
    { 
      field: 'fillStatus', 
      headerName: 'Status', 
      width: 120,
      renderCell: (params) => {
        const percentage = getFillPercentage(params.row.currentLevel, params.row.capacity);
        let label = 'Empty';
        let color = 'default';
        if (params.row.minimumLevel != null && Number(params.row.currentLevel) <= Number(params.row.minimumLevel)) {
          label = 'Reorder'; color = 'error';
        } else if (percentage >= 90) { label = 'Full'; color = 'success'; }
        else if (percentage >= 70) { label = 'High'; color = 'success'; }
        else if (percentage >= 40) { label = 'Medium'; color = 'primary'; }
        else if (percentage >= 20) { label = 'Low'; color = 'warning'; }
        else if (percentage > 0) { label = 'Critical'; color = 'error'; }
        return <Chip label={label} color={color} size="small" />;
      }
    },
    { field: 'isActive', headerName: 'Active', width: 80, renderCell: (params) => (params.value ? 'Yes' : 'No') },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Box display="flex" gap={1}>
          <Tooltip title="Edit Tank" arrow>
            <IconButton
              color="success"
              component={Link}
              to={`/fuel/tanks/edit/${params.row.id}`}
            >
              <FaEdit />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Tank" arrow>
            <IconButton
              color="error"
              onClick={() => handleOpen(params.row.id)}
            >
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
          Fuel Tanks
        </MuiTypography>
      </Breadcrumb>
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4">Fuel Tanks</Typography>
            <Button variant="contained" component={Link} to="/fuel/tanks/create">
              Add Tank
            </Button>
          </Box>
          <DataGrid
            rows={rows}
            columns={tankColumns}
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
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>Are you sure you want to delete this tank?</DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleConfirm} color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default FuelTankList;
