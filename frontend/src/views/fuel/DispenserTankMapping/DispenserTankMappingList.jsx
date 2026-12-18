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
  Chip,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import { DataGrid } from '@mui/x-data-grid';
import { FaEdit, FaTrash } from "react-icons/fa";
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';
import axios from 'axios';
import { useAuth } from '../../../contexts/AuthContext.jsx';

const DispenserTankMappingList = () => {
  const { selectedBranch } = useAuth();
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const paginationModel = { page: 0, pageSize: 10 };

  useEffect(() => {
    fetchMappings();
  }, [selectedBranch]);

  const fetchMappings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = {};
      if (selectedBranch?.id) {
        params.branchId = selectedBranch.id;
      }
      const res = await axios.get(`${PMS_BL_URL}/api/dispenser-tank-mapping`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        params,
      });
      const data = res.data;
      const rawRows = Array.isArray(data) ? data : [];
      setRows(rawRows.map((row, i) => ({ ...row, id: row.id ?? i })));
    } catch (error) {
      console.error("Error fetching dispenser tank mappings", error);
      setRows([]);
    } finally {
      setLoading(false);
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
      await axios.delete(`${PMS_BL_URL}/api/dispenser-tank-mapping/${selectedId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      await fetchMappings();
      setOpen(false);
    } catch (error) {
      console.error("Error deleting mapping", error);
    }
  };

  const mappingColumns = [
    { field: 'dispenserName', headerName: 'Dispenser', width: 150 },
    { field: 'location', headerName: 'Location', width: 150 },
    { field: 'tankName', headerName: 'Tank Name', width: 150 },
    { field: 'nozzleNumber', headerName: 'Nozzle No.', width: 120 },
    { field: 'fuelType', headerName: 'Fuel Type', width: 140 },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value || 'ACTIVE'}
          color={params.value === 'ACTIVE' ? 'success' : 'default'}
          size="small"
        />
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Box display="flex" gap={1}>
          <Tooltip title="Edit Mapping" arrow>
            <IconButton
              color="success"
              component={Link}
              to={`/fuel/dispenser-tank-mapping/edit/${params.row.id}`}
            >
              <FaEdit />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Mapping" arrow>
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
          Dispenser Tank Mappings
        </MuiTypography>
      </Breadcrumb>
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <MuiTypography variant="h4">Dispenser Tank Mappings</MuiTypography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button variant="contained" component={Link} to="/fuel/dispenser-tank-mapping/create">
                Add Mapping
              </Button>
              <Button variant="outlined" component={Link} to="/fuel/dispenser/create">
                Configure Dispenser
              </Button>
            </Box>
          </Box>
          <DataGrid
            rows={rows}
            columns={mappingColumns}
            getRowId={(row) => row.id}
            initialState={{ pagination: { paginationModel } }}
            pageSizeOptions={[5, 10, 25]}
            autoHeight
            density="compact"
            loading={loading}
            className="data-grid-compact"
          />
        </CardContent>
      </Card>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>Are you sure you want to delete this mapping?</DialogContent>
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

export default DispenserTankMappingList;