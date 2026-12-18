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
  FormControlLabel,
  Switch,
  Card,
  CardHeader,
  CardContent,
  Alert,
  CircularProgress,
  Typography,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

export default function FuelTankForm() {
  const { user, selectedBranch } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { id } = useParams();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    tankName: '',
    fuelTypeId: '',
    capacity: '',
    currentLevel: '',
    minimumLevel: '',
    isActive: true,
    tenantId: user?.tenantId || '',
  });

  const [fuelTypes, setFuelTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(isEdit);

  useEffect(() => {
    fetchFuelTypes();
    if (isEdit) {
      fetchTank();
    }
  }, [id]);

  const fetchFuelTypes = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${PMS_BL_URL}/api/fuel-type`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setFuelTypes(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching fuel types:", err);
    }
  };

  const fetchTank = () => {
    const token = localStorage.getItem('token');
    fetch(`${PMS_BL_URL}/api/tank/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch tank');
        return res.json();
      })
      .then(data => {
        setFormData({
          tankName: data.tankName || '',
          fuelTypeId: data.fuelType?.id || '',
          capacity: data.capacity || '',
          currentLevel: data.currentLevel || '',
          minimumLevel: data.minimumLevel || '',
          isActive: data.isActive !== undefined ? data.isActive : true,
          tenantId: data.tenantId || user?.tenantId || '',
          branchId: data.branchId || '',
        });
        setFetchLoading(false);
      })
      .catch(err => {
        console.error("Error fetching tank:", err);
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

    // Validate branch selection
    if (!selectedBranch?.id) {
      setError('Please select a branch from the dropdown before creating a tank.');
      setLoading(false);
      return;
    }

    const capacity = Number(formData.capacity);
    const currentLevel = Number(formData.currentLevel || 0);
    const minimumLevel = Number(formData.minimumLevel || 0);
    if (!Number.isFinite(capacity) || capacity <= 0) {
      setError('Tank capacity must be greater than zero.');
      setLoading(false);
      return;
    }
    if (currentLevel < 0 || currentLevel > capacity) {
      setError('Current level must be between zero and the tank capacity.');
      setLoading(false);
      return;
    }
    if (minimumLevel < 0 || minimumLevel > capacity) {
      setError('Minimum level must be between zero and the tank capacity.');
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('token');
    const tenantId = user?.tenantId;
    const branchId = selectedBranch?.id;
    const url = isEdit 
      ? `${PMS_BL_URL}/api/tank/${tenantId}/${branchId}/${id}`
      : `${PMS_BL_URL}/api/tank/${tenantId}/${branchId}`;
    
    const method = isEdit ? 'PUT' : 'POST';

    // Prepare payload matching backend DTO structure
    const payload = {
      tankNumber: formData.tankName,
      fuelTypeId: formData.fuelTypeId ? parseInt(formData.fuelTypeId) : null,
      capacity: formData.capacity ? parseFloat(formData.capacity) : 0,
      currentLevel: formData.currentLevel ? parseFloat(formData.currentLevel) : 0,
      minimumLevel: formData.minimumLevel ? parseFloat(formData.minimumLevel) : 0,
      status: formData.isActive ? 'ACTIVE' : 'INACTIVE',
    };

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to save tank: ${errorText}`);
      }

      showToast(isEdit ? 'Tank updated successfully!' : 'Tank created successfully!', 'success');
      navigate('/fuel/tanks');
    } catch (err) {
      console.error("Error saving tank:", err);
      setError(err.message);
      showToast('Failed to save tank', 'error');
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      tankName: '',
      fuelTypeId: '',
      capacity: '',
      currentLevel: '',
      minimumLevel: '',
      isActive: true,
      tenantId: user?.tenantId || '',
    });
  };

  if (fetchLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  const selectedFuelType = fuelTypes.find((type) => String(type.id) === String(formData.fuelTypeId));
  const unit = selectedFuelType?.unit || 'Liters';

  return (
    <>
      <Breadcrumb>
        <Typography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </Typography>
        <Typography component={Link} to="/fuel/tanks" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Fuel Tanks
        </Typography>
        <Typography variant="subtitle2" color="primary" className="link-breadcrumb">
          {isEdit ? 'Edit Tank' : 'Add Tank'}
        </Typography>
      </Breadcrumb>

      <Card>
        <CardHeader title={isEdit ? 'Edit Fuel Tank' : 'Add New Fuel Tank'} />
        <CardContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Box sx={{ mb: 3, p: 2, bgcolor: 'background.default', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Selected Branch
              </Typography>
              <Typography variant="h6" color={selectedBranch ? 'primary' : 'error'}>
                {selectedBranch ? selectedBranch.branchName : 'No branch selected - Please select a branch from the dropdown above'}
              </Typography>
            </Box>

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Tank Name"
                  name="tankName"
                  value={formData.tankName}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Tank-001"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Fuel Type</InputLabel>
                  <Select
                    name="fuelTypeId"
                    value={formData.fuelTypeId}
                    onChange={handleChange}
                    label="Fuel Type"
                  >
                    {fuelTypes.map((type) => (
                      <MenuItem key={type.id} value={type.id}>
                        {type.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={`Capacity (${unit})`}
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleChange}
                  type="number"
                  inputProps={{ min: 0 }}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={`Current Level (${unit})`}
                  name="currentLevel"
                  value={formData.currentLevel}
                  onChange={handleChange}
                  type="number"
                  inputProps={{ min: 0, max: formData.capacity || undefined }}
                  error={formData.currentLevel !== '' && Number(formData.currentLevel) > Number(formData.capacity || 0)}
                  helperText={formData.currentLevel !== '' && Number(formData.currentLevel) > Number(formData.capacity || 0)
                    ? 'Current level cannot exceed capacity.'
                    : ''}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={`Minimum Stock Level (${unit})`}
                  name="minimumLevel"
                  value={formData.minimumLevel}
                  onChange={handleChange}
                  type="number"
                  inputProps={{ min: 0, max: formData.capacity || undefined }}
                  error={formData.minimumLevel !== '' && Number(formData.minimumLevel) > Number(formData.capacity || 0)}
                  helperText={formData.minimumLevel !== '' && Number(formData.minimumLevel) > Number(formData.capacity || 0)
                    ? 'Minimum level cannot exceed capacity.'
                    : 'Used for low-stock alerts.'}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      name="isActive"
                    />
                  }
                  label="Active"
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
                    onClick={() => navigate('/fuel/tanks')}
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
