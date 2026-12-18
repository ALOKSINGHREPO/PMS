import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  LinearProgress,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from '@mui/material';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { FaEdit, FaTrash } from "react-icons/fa";
import { PMS_BL_URL } from 'Constant';
import { DataGrid } from '@mui/x-data-grid';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';
import axios from 'axios';

function TabPanel({ children, value, index }) {
  return value === index ? <Box>{children}</Box> : null;
}

export default function TankMonitoringDashboard() {
  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();
  const [tanks, setTanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });

  useEffect(() => {
    fetchTanks();
    // Refresh every 30 seconds
    const interval = setInterval(fetchTanks, 30000);
    return () => clearInterval(interval);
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
      setTanks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching tanks:", err);
      setError('Failed to fetch tank data');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${PMS_BL_URL}/api/tank/${deleteDialog.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      showToast('Tank deleted successfully', 'success');
      fetchTanks();
      setDeleteDialog({ open: false, id: null });
    } catch (err) {
      console.error("Error deleting tank:", err);
      showToast('Failed to delete tank', 'error');
    }
  };

  const getFillPercentage = (current, capacity) => {
    if (!capacity || capacity === 0) return 0;
    return Math.min(100, Math.max(0, (current / capacity) * 100));
  };

  const getFillStatus = (current, capacity, minimum) => {
    const percentage = getFillPercentage(current, capacity);
    const minPercentage = minimum ? (minimum / capacity) * 100 : 10;
    
    if (percentage <= minPercentage) {
      return { color: 'error', label: 'Critical', icon: <WarningIcon /> };
    } else if (percentage <= minPercentage * 2) {
      return { color: 'warning', label: 'Low', icon: <WarningIcon /> };
    } else {
      return { color: 'success', label: 'Normal', icon: <CheckCircleIcon /> };
    }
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
                color={percentage >= 70 ? 'success' : percentage >= 40 ? 'primary' : percentage >= 20 ? 'warning' : 'error'}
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
              onClick={() => setDeleteDialog({ open: true, id: params.row.id })}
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
        <Typography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </Typography>
        <Typography variant="subtitle2" color="primary" className="link-breadcrumb">
          Tank Management
        </Typography>
      </Breadcrumb>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h4">Tank Management</Typography>
        <Typography variant="body2" color="text.secondary">
          Monitor and manage fuel tanks
        </Typography>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="Monitoring Dashboard" />
          <Tab label="Tank List" />
        </Tabs>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      ) : (
        <>
          <TabPanel value={tabValue} index={0}>
            <Grid container spacing={3}>
              {tanks.map((tank) => {
                const fillPercentage = getFillPercentage(tank.currentLevel, tank.capacity);
                const status = getFillStatus(tank.currentLevel, tank.capacity, tank.minimumLevel);
                
                return (
                  <Grid item xs={12} sm={6} md={4} key={tank.id}>
                    <Card>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <LocalGasStationIcon sx={{ mr: 1, color: 'primary.main' }} />
                          <Typography variant="h6" sx={{ flexGrow: 1 }}>
                            {tank.tankName || tank.name}
                          </Typography>
                          <Chip
                            icon={status.icon}
                            label={status.label}
                            color={status.color}
                            size="small"
                          />
                        </Box>

                        <Box sx={{ mb: 2 }}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Fuel Type: {tank.fuelType?.name || 'N/A'}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Capacity: {tank.capacity} L
                          </Typography>
                        </Box>

                        <Box sx={{ mb: 2 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="body2">
                              Current: {tank.currentLevel} L
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {fillPercentage.toFixed(1)}%
                            </Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={fillPercentage}
                            color={status.color}
                            sx={{ height: 10, borderRadius: 5 }}
                          />
                        </Box>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                          <Typography variant="body2" color="text.secondary">
                            Min: {tank.minimumLevel} L
                          </Typography>
                          {/* <Typography variant="body2" color="text.secondary">
                            Available: {(tank.capacity - tank.currentLevel).toFixed(2)} L
                          </Typography> */}
                           {fillPercentage <= (tank.minimumLevel / tank.capacity) * 100 && (
                          <Alert severity="error" sx={{ mt: 0, py: 0 }}>
                            Low stock alert!
                          </Alert>
                        )}
                        </Box>

                       
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}

              {tanks.length === 0 && (
                <Grid item xs={12}>
                  <Alert severity="info">
                    No tanks found. Add tanks to start monitoring.
                  </Alert>
                </Grid>
              )}
            </Grid>
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <Card>
              <CardContent>
                <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                  <Button variant="contained" component={Link} to="/fuel/tanks/create">
                    Add Tank
                  </Button>
                </Box>
                <DataGrid
                  rows={tanks.map((row, i) => ({ ...row, id: row.id ?? i }))}
                  columns={tankColumns}
                  getRowId={(row) => row.id}
                  pageSizeOptions={[5, 10, 25]}
                  autoHeight
                  density="compact"
                />
              </CardContent>
            </Card>
          </TabPanel>
        </>
      )}

      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null })}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>Are you sure you want to delete this tank?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, id: null })}>Cancel</Button>
          <Button onClick={handleDelete} color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
