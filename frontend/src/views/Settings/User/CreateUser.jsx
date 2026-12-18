import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  TextField,
  Button,
  Grid,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Card,
  CardContent,
  Snackbar,
  Alert,
  Typography,
  Box,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import axios from 'axios';
import { PMS_BL_URL } from 'Constant';

const CreateUser = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    tenant_id: '',
    branch_id: '',
    username: '',
    password: '',
    email: '',
    fullName: '',
    role: '',
    isActive: true,
  });

  const [tenants, setTenants] = useState([]);
  const [branches, setBranches] = useState([]);
  const [roles, setRoles] = useState(['ADMIN', 'TENANT_OWNER', 'MANAGER', 'ATTENDANT']);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  const hideToast = () => {
    setToast((prev) => ({ ...prev, open: false }));
  };

  useEffect(() => {
    fetchTenants();
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${PMS_BL_URL}/api/roles`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = res.data;
      console.log('Roles data:', data);
      const rolesArray = Array.isArray(data) ? data : (data?.content || []);
      console.log('Roles array:', rolesArray);
      // Extract role names if they come as objects
      const roleNames = rolesArray.map(r => r.name || r);
      setRoles(roleNames);
    } catch (error) {
      console.error('Error fetching roles', error);
      // Set default roles if API fails
      setRoles(['ADMIN', 'TENANT_OWNER', 'MANAGER', 'ATTENDANT']);
    }
  };

  const fetchTenants = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${PMS_BL_URL}/api/tenant/getAllTenant`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = res.data;
      setTenants(Array.isArray(data) ? data : (data?.content || []));
    } catch (error) {
      console.error('Error fetching tenants', error);
    }
  };

  const fetchBranches = async (tenantId) => {
    if (!tenantId) {
      setBranches([]);
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${PMS_BL_URL}/api/branch/getAllBranch`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = res.data;
      const allBranches = Array.isArray(data) ? data : (data?.content || []);
      setBranches(allBranches.filter((b) => b.tenantId === parseInt(tenantId)));
    } catch (error) {
      console.error('Error fetching branches', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });

    if (name === 'tenant_id') {
      fetchBranches(value);
      setFormData((prev) => ({ ...prev, branch_id: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const response = await axios.post(`${PMS_BL_URL}/api/users`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      console.log('User created successfully:', response.data);
      showToast('User created successfully!', 'success');
      navigate('/settings/user');
    } catch (error) {
      console.error('Error creating user:', error.response?.data || error.message);
      showToast(error.response?.data?.message || 'Failed to create user', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/settings/user');
  };

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4">Create User</Typography>
      </Box>
      
      <Button
        component={Link}
        to="/settings/user"
        variant="outlined"
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2 }}
      >
        Back
      </Button>
      
      <Card>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Tenant</InputLabel>
                  <Select
                    label="Tenant"
                    name="tenant_id"
                    value={formData.tenant_id}
                    onChange={handleChange}
                    required
                  >
                    <MenuItem value="">Select Tenant</MenuItem>
                    {tenants && tenants.map((t) => (
                      <MenuItem key={t.id} value={t.id}>
                        {t.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Branch</InputLabel>
                  <Select
                    label="Branch"
                    name="branch_id"
                    value={formData.branch_id}
                    onChange={handleChange}
                  >
                    <MenuItem value="">None (Tenant Owner)</MenuItem>
                    {branches && branches.map((b) => (
                      <MenuItem key={b.id} value={b.id}>
                        {b.branchName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  fullWidth
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  fullWidth
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Full Name"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  fullWidth
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Role</InputLabel>
                  <Select
                    label="Role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    required
                  >
                    <MenuItem value="">Select Role</MenuItem>
                    {roles && roles.map((role) => (
                      <MenuItem key={role} value={role}>
                        {role}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} display="flex" justifyContent="flex-end" gap={2}>
                <Button variant="contained" color="success" type="submit">
                  Save
                </Button>
                <Button variant="outlined" color="error" onClick={handleCancel}>
                  Cancel
                </Button>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>
      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={hideToast}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={hideToast} severity={toast.severity} sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
}

export default CreateUser;
