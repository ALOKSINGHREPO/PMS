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
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { PMS_BL_URL } from 'Constant';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

export default function NozzleList() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [nozzles, setNozzles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNozzles();
  }, []);

  const fetchNozzles = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${PMS_BL_URL}/api/nozzle`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setNozzles(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching nozzles:", err);
      showToast('Failed to fetch nozzles', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this nozzle?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${PMS_BL_URL}/api/nozzle/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (res.ok) {
        showToast('Nozzle deleted successfully', 'success');
        fetchNozzles();
      } else {
        showToast('Failed to delete nozzle', 'error');
      }
    } catch (err) {
      console.error("Error deleting nozzle:", err);
      showToast('Failed to delete nozzle', 'error');
    }
  };

  const columns = [
   
    { field: 'nozzleNumber', headerName: 'Nozzle Number', width: 150 },
    { field: 'nozzleName', headerName: 'Nozzle Name', width: 150 },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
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
              to={`/fuel/nozzles/edit/${params.row.id}`}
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
          Nozzles
        </Typography>
      </Breadcrumb>

      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4">Nozzles</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              component={Link}
              to="/fuel/nozzles/create"
            >
              Add Nozzle
            </Button>
          </Box>

          <Box sx={{ height: 500, width: '100%' }}>
            <DataGrid
              rows={nozzles}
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
