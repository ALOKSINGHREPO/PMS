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

export default function TankTransactionForm() {
  const { user, selectedBranch } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { id } = useParams();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    tankId: '',
    transactionType: 'FILLING',
    quantity: '',
    remarks: '',
    transactionDate: new Date().toISOString().slice(0, 16),
    tenantId: user?.tenantId || '',
  });

  const [tanks, setTanks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTanks();
  }, []);

  const fetchTanks = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${PMS_BL_URL}/api/tank`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setTanks(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching tanks:", err);
    }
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
      setError('Please select a branch from the dropdown before recording a transaction.');
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('token');
    const url = `${PMS_BL_URL}/api/tank-transactions`;
    const method = 'POST';

    // Prepare payload matching backend entity structure
    const payload = {
      tankId: formData.tankId ? parseInt(formData.tankId) : null,
      transactionType: formData.transactionType,
      quantity: formData.quantity ? parseFloat(formData.quantity) : null,
      remarks: formData.remarks,
      transactionDate: formData.transactionDate,
      tenantId: formData.tenantId || user?.tenantId,
      branchId: selectedBranch?.id || null,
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
        throw new Error(`Failed to save transaction: ${errorText}`);
      }

      showToast('Transaction recorded successfully!', 'success');
      navigate('/fuel/tank-transactions');
    } catch (err) {
      console.error("Error saving transaction:", err);
      setError(err.message);
      showToast('Failed to save transaction', 'error');
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      tankId: '',
      transactionType: 'FILLING',
      quantity: '',
      remarks: '',
      transactionDate: new Date().toISOString().slice(0, 16),
      tenantId: user?.tenantId || '',
    });
  };

  return (
    <>
      <Breadcrumb>
        <Typography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </Typography>
        <Typography component={Link} to="/fuel/tank-transactions" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Tank Transactions
        </Typography>
        <Typography variant="subtitle2" color="primary" className="link-breadcrumb">
          {isEdit ? 'Edit Transaction' : 'Add Transaction'}
        </Typography>
      </Breadcrumb>

      <Card>
        <CardHeader title={isEdit ? 'Edit Tank Transaction' : 'Add Tank Transaction'} />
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
                  <InputLabel>Tank</InputLabel>
                  <Select
                    name="tankId"
                    value={formData.tankId}
                    onChange={handleChange}
                    label="Tank"
                  >
                    <MenuItem value="">Select Tank</MenuItem>
                    {tanks.map((tank) => (
                      <MenuItem key={tank.id} value={tank.id}>
                        {tank.tankName || tank.name} ({tank.capacity} L)
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Transaction Type</InputLabel>
                  <Select
                    name="transactionType"
                    value={formData.transactionType}
                    onChange={handleChange}
                    label="Transaction Type"
                  >
                    <MenuItem value="FILLING">Filling (Stock In)</MenuItem>
                    <MenuItem value="SALE">Sale (Stock Out)</MenuItem>
                    <MenuItem value="ADJUSTMENT">Adjustment</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Quantity (Liters)"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  type="number"
                  inputProps={{ min: 0, step: 0.01 }}
                  required
                  helperText="Positive for filling, negative for sale/adjustment"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Transaction Date"
                  name="transactionDate"
                  type="datetime-local"
                  value={formData.transactionDate}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Remarks"
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleChange}
                  multiline
                  rows={3}
                  placeholder="Optional notes about this transaction"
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
                    onClick={() => navigate('/fuel/tank-transactions')}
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
