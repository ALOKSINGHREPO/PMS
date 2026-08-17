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
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import { DataGrid } from '@mui/x-data-grid';
import { FaEdit, FaTrash } from "react-icons/fa";
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';
import axios from 'axios';
import { useAuth } from '../../../contexts/AuthContext.jsx';

const FuelDispenserList = () => {
  const { selectedBranch } = useAuth();
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const paginationModel = { page: 0, pageSize: 10 };

  useEffect(() => {
    fetchDispensers();
  }, [selectedBranch]);

  const fetchDispensers = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = {};
      if (selectedBranch?.id) {
        params.branchId = selectedBranch.id;
      }
      const res = await axios.get(`${PMS_BL_URL}/api/dispenser`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        params,
      });
      const data = res.data;
      const rawRows = Array.isArray(data) ? data : [];
      setRows(rawRows.map((row, i) => ({ ...row, id: row.id ?? i })));
    } catch (error) {
      console.error("Error fetching dispensers", error);
      setRows([]);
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
      await axios.delete(`${PMS_BL_URL}/api/dispenser/${selectedId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      await fetchDispensers();
      setOpen(false);
    } catch (error) {
      console.error("Error deleting dispenser", error);
    }
  };

  const dispenserColumns = [
    { field: 'name', headerName: 'Name', width: 150 },
    { field: 'fuelType', headerName: 'Fuel Type', width: 120 },
    { field: 'location', headerName: 'Location', width: 150 },
    { field: 'manufacturer', headerName: 'Manufacturer', width: 150 },
    { field: 'capacity', headerName: 'Capacity (L)', width: 120 },
    { field: 'status', headerName: 'Status', width: 100 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Box display="flex" gap={1}>
          <Tooltip title="Edit Dispenser" arrow>
            <IconButton
              color="success"
              component={Link}
              to={`/fuel/dispenser/edit/${params.row.id}`}
            >
              <FaEdit />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Dispenser" arrow>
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
          Fuel Dispensers
        </MuiTypography>
        <Button variant="contained" component={Link} to="/fuel/dispenser/create">
          Add Dispenser
        </Button>
      </Breadcrumb>
      <Card>
        <CardContent>
          <DataGrid
            rows={rows}
            columns={dispenserColumns}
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
        <DialogContent>Are you sure you want to delete this dispenser?</DialogContent>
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

export default FuelDispenserList;
