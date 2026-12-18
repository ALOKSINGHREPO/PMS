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
  FormControlLabel,
  Switch,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

export default function FuelDispenserForm() {
  const { user, selectedBranch } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { id } = useParams();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    name: '',
    dispenserCode: '',
    location: '',
    serialNumber: '',
    manufacturer: '',
    model: '',
    installationDate: '',
    lastCalibrationDate: '',
    nextCalibrationDueDate: '',
    flowRate: '',
    maxDispensePerTransaction: '',
    ipAddress: '',
    hardwareStatus: 'OFFLINE',
    status: 'ACTIVE',
    isActive: true,
    tenantId: user?.tenantId || '',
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
          dispenserCode: data.dispenserCode || '',
          location: data.location || '',
          serialNumber: data.serialNumber || '',
          manufacturer: data.manufacturer || '',
          model: data.model || '',
          installationDate: data.installationDate || '',
          lastCalibrationDate: data.lastCalibrationDate || '',
          nextCalibrationDueDate: data.nextCalibrationDueDate || '',
          flowRate: data.flowRate || '',
          maxDispensePerTransaction: data.maxDispensePerTransaction || '',
          ipAddress: data.ipAddress || '',
          hardwareStatus: data.hardwareStatus || 'OFFLINE',
          status: data.status || 'ACTIVE',
          isActive: data.status === 'ACTIVE',
          tenantId: data.tenantId || user?.tenantId || '',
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
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validate branch selection
    if (!selectedBranch?.id) {
      setError('Please select a branch from the dropdown before creating a dispenser.');
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('token');
    const tenantId = user?.tenantId;
    const branchId = selectedBranch?.id;
    const url = isEdit 
      ? `${PMS_BL_URL}/api/dispenser/${tenantId}/${branchId}/${id}`
      : `${PMS_BL_URL}/api/dispenser/${tenantId}/${branchId}`;
    
    const method = isEdit ? 'PUT' : 'POST';

    // Prepare payload matching backend entity structure
    const payload = {
      name: formData.name,
      dispenserCode: formData.dispenserCode,
      location: formData.location,
      serialNumber: formData.serialNumber,
      manufacturer: formData.manufacturer,
      model: formData.model,
      installationDate: formData.installationDate || null,
      lastCalibrationDate: formData.lastCalibrationDate || null,
      nextCalibrationDueDate: formData.nextCalibrationDueDate || null,
      flowRate: formData.flowRate ? parseFloat(formData.flowRate) : null,
      maxDispensePerTransaction: formData.maxDispensePerTransaction ? parseFloat(formData.maxDispensePerTransaction) : null,
      ipAddress: formData.ipAddress,
      hardwareStatus: formData.hardwareStatus,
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
        throw new Error(`Failed to save dispenser: ${errorText}`);
      }

      showToast(isEdit ? 'Dispenser updated successfully!' : 'Dispenser created successfully!', 'success');
      navigate('/fuel/dispenser');
    } catch (err) {
      console.error("Error saving dispenser:", err);
      setError(err.message);
      showToast('Failed to save dispenser', 'error');
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: '',
      dispenserCode: '',
      location: '',
      serialNumber: '',
      manufacturer: '',
      model: '',
      installationDate: '',
      lastCalibrationDate: '',
      nextCalibrationDueDate: '',
      flowRate: '',
      maxDispensePerTransaction: '',
      ipAddress: '',
      hardwareStatus: 'OFFLINE',
      status: 'ACTIVE',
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
                  label="Dispenser Code"
                  name="dispenserCode"
                  value={formData.dispenserCode}
                  onChange={handleChange}
                  required
                  placeholder="e.g., DISP-001"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Dispenser Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Main Pump"
                />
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
                  label="Serial Number"
                  name="serialNumber"
                  value={formData.serialNumber}
                  onChange={handleChange}
                  placeholder="e.g., SN-123456"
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
                  label="Model"
                  name="model"
                  value={formData.model}
                  onChange={handleChange}
                  placeholder="e.g., Vista 200"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Installation Date"
                  name="installationDate"
                  value={formData.installationDate}
                  onChange={handleChange}
                  type="date"
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Calibration Date"
                  name="lastCalibrationDate"
                  value={formData.lastCalibrationDate}
                  onChange={handleChange}
                  type="date"
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Next Calibration Due Date"
                  name="nextCalibrationDueDate"
                  value={formData.nextCalibrationDueDate}
                  onChange={handleChange}
                  type="date"
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Flow Rate (L/min)"
                  name="flowRate"
                  value={formData.flowRate}
                  onChange={handleChange}
                  type="number"
                  inputProps={{ min: 0, step: 0.1 }}
                  placeholder="e.g., 45"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Max Dispense Per Transaction (L)"
                  name="maxDispensePerTransaction"
                  value={formData.maxDispensePerTransaction}
                  onChange={handleChange}
                  type="number"
                  inputProps={{ min: 0, step: 0.1 }}
                  placeholder="e.g., 100"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="IP Address"
                  name="ipAddress"
                  value={formData.ipAddress}
                  onChange={handleChange}
                  placeholder="e.g., 192.168.1.100"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Hardware Status</InputLabel>
                  <Select
                    name="hardwareStatus"
                    value={formData.hardwareStatus}
                    onChange={handleChange}
                    label="Hardware Status"
                  >
                    <MenuItem value="ONLINE">Online</MenuItem>
                    <MenuItem value="OFFLINE">Offline</MenuItem>
                    <MenuItem value="MAINTENANCE">Maintenance</MenuItem>
                    <MenuItem value="ERROR">Error</MenuItem>
                  </Select>
                </FormControl>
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
