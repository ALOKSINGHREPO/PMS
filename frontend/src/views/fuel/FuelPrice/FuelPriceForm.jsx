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
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

export default function FuelPriceForm() {
  const { user, selectedBranch } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { id } = useParams();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    fuelTypeId: '',
    price: '',
    effectiveDate: new Date().toISOString().split('T')[0],
    tenantId: user?.tenantId || '',
  });

  const [fuelTypes, setFuelTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(isEdit);

  useEffect(() => {
    fetchFuelTypes();
    if (isEdit) {
      fetchPrice();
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
      setFuelTypes([]);
    }
  };

  const fetchPrice = () => {
    const token = localStorage.getItem('token');
    fetch(`${PMS_BL_URL}/api/fuel-prices/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch price');
        return res.json();
      })
      .then(data => {
        setFormData({
          fuelTypeId: data.fuelTypeId || '',
          price: data.price || '',
          effectiveDate: data.effectiveDate || new Date().toISOString().split('T')[0],
        });
        setFetchLoading(false);
      })
      .catch(err => {
        console.error("Error fetching price:", err);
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
      setError('Please select a branch from the dropdown before setting a price.');
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('token');
    const tenantId = user?.tenantId;
    const branchId = selectedBranch?.id;
    const url = `${PMS_BL_URL}/api/fuel-prices/${tenantId}/${branchId}`;
    const method = 'POST';

    // Prepare payload matching backend entity structure
    const payload = {
      fuelTypeId: formData.fuelTypeId ? parseInt(formData.fuelTypeId) : null,
      price: formData.price ? parseFloat(formData.price) : null,
      effectiveDate: formData.effectiveDate,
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
        throw new Error(`Failed to save price: ${errorText}`);
      }

      showToast('Price created successfully!', 'success');
      navigate('/fuel/prices');
    } catch (err) {
      console.error("Error saving price:", err);
      setError(err.message);
      showToast('Failed to save price', 'error');
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      fuelTypeId: '',
      price: '',
      effectiveDate: new Date().toISOString().split('T')[0],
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
        <Typography component={Link} to="/fuel/prices" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Fuel Prices
        </Typography>
        <Typography variant="subtitle2" color="primary" className="link-breadcrumb">
          {isEdit ? 'Edit Price' : 'Add Price'}
        </Typography>
      </Breadcrumb>

      <Card>
        <CardHeader title={isEdit ? 'Edit Fuel Price' : 'Add New Fuel Price'} />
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
                  label="Price (₹/L)"
                  name="price"
                  type="number"
                  value={formData.price}
                  onChange={handleChange}
                  inputProps={{ min: 0, step: 0.01 }}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Effective Date"
                  name="effectiveDate"
                  type="date"
                  value={formData.effectiveDate}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                  required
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
                    onClick={() => navigate('/fuel/prices')}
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
