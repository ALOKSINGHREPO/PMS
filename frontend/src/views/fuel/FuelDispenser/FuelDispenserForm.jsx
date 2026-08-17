import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  TextField,
  Button,
  Grid,
  Box,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Card,
  CardHeader,
  CardContent,
  Alert,
  CircularProgress,
  Typography,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

export default function FuelDispenserForm() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    name: '',
    fuelType: '',
    status: 'ACTIVE',
    location: '',
    manufacturer: '',
    capacity: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      fetchDispenser();
    }
  }, [id]);

  const fetchDispenser = () => {
    const token = localStorage.getItem('token');
    fetch(`${PMS_BL_URL}/api/dispenser/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch dispenser');
        return res.json();
      })
      .then(data => {
        setFormData({
          name: data.name || '',
          fuelType: data.fuelType || '',
          status: data.status || 'ACTIVE',
          location: data.location || '',
          manufacturer: data.manufacturer || '',
          capacity: data.capacity || '',
        });
        setFetchLoading(false);
      })
      .catch(err => {
        console.error("Error fetching dispenser:", err);
        setError(err.message);
        setFetchLoading(false);
      });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const token = localStorage.getItem('token');
    const url = isEdit 
      ? `${PMS_BL_URL}/api/dispenser/${id}`
      : `${PMS_BL_URL}/api/dispenser`;
    
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Failed to save dispenser');

      alert(isEdit ? 'Dispenser updated successfully!' : 'Dispenser created successfully!');
      navigate('/fuel/dispenser');
    } catch (err) {
      console.error("Error saving dispenser:", err);
      setError(err.message);
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: '',
      fuelType: '',
      status: 'ACTIVE',
      location: '',
      manufacturer: '',
      capacity: '',
    });
  };

  if (fetchLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <Breadcrumb>
        <Typography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </Typography>
        <Typography component={Link} to="/fuel/dispenser" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Fuel Dispensers
        </Typography>
        <Typography variant="subtitle2" color="primary" className="link-breadcrumb">
          {isEdit ? 'Edit Dispenser' : 'Add Dispenser'}
        </Typography>
      </Breadcrumb>

      <Card>
        <CardHeader title={isEdit ? 'Edit Fuel Dispenser' : 'Add New Fuel Dispenser'} />
        <CardContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Dispenser Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Fuel Type</InputLabel>
                  <Select
                    name="fuelType"
                    value={formData.fuelType}
                    onChange={handleChange}
                    label="Fuel Type"
                  >
                    <MenuItem value="PETROL">Petrol</MenuItem>
                    <MenuItem value="DIESEL">Diesel</MenuItem>
                    <MenuItem value="CNG">CNG</MenuItem>
                    <MenuItem value="LPG">LPG</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Status</InputLabel>
                  <Select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    label="Status"
                  >
                    <MenuItem value="ACTIVE">Active</MenuItem>
                    <MenuItem value="INACTIVE">Inactive</MenuItem>
                    <MenuItem value="MAINTENANCE">Maintenance</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g., Pump 1, Bay A"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Manufacturer"
                  name="manufacturer"
                  value={formData.manufacturer}
                  onChange={handleChange}
                  placeholder="e.g., Wayne, Tokheim"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Capacity (Liters)"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleChange}
                  type="number"
                  inputProps={{ min: 0 }}
                />
              </Grid>

              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    disabled={loading}
                  >
                    {loading ? <CircularProgress size={24} /> : (isEdit ? 'Update' : 'Create')}
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={handleReset}
                    disabled={loading}
                  >
                    Reset
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => navigate('/fuel/dispenser')}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
