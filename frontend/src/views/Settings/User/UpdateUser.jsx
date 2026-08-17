import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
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
  CardContent,
} from '@mui/material';
import axios from 'axios';
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';
import { PMS_BL_URL } from 'Constant';
import { useToast } from '../../../contexts/ToastContext.jsx';

export default function UpdateUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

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
  const [roles, setRoles] = useState([]);

  useEffect(() => {
    fetchUser();
    fetchTenants();
    fetchRoles();
  }, [id]);

  const fetchRoles = async () => {
    try {
      const res = await axios.get(`${PMS_BL_URL}/api/roles`);
      const data = res.data;
      setRoles(Array.isArray(data) ? data : (data?.content || []));
    } catch (error) {
      console.error('Error fetching roles', error);
    }
  };

  const fetchUser = async () => {
    try {
      const res = await axios.get(`${PMS_BL_URL}/api/users/${id}`);
      setFormData(res.data);
      if (res.data.tenant_id) {
        fetchBranches(res.data.tenant_id);
      }
    } catch (error) {
      console.error('Error loading user', error);
    }
  };

  const fetchTenants = async () => {
    try {
      const res = await axios.get(`${PMS_BL_URL}/api/tenant/getAllTenant`);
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
      const res = await axios.get(`${PMS_BL_URL}/api/branch/getAllBranch`);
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
    try {
      await axios.put(`${PMS_BL_URL}/api/users/${id}`, formData);
      showToast('User updated successfully!', 'success');
      navigate('/settings/user');
    } catch (error) {
      console.error('Error updating user:', error);
      showToast('Failed to update user', 'error');
    }
  };

  const handleCancel = () => {
    navigate('/settings/user');
  };

  return (
    <>
      <Breadcrumb>
        <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          User Management
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Update User
        </MuiTypography>
      </Breadcrumb>
      <Card>
        <CardContent>
          <h2>Update User</h2>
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
                    {tenants.map((t) => (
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
                    {branches.map((b) => (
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
                  placeholder="Leave blank to keep current"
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
                    {roles.map((role) => (
                      <MenuItem key={role.id} value={role.name}>
                        {role.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} display="flex" justifyContent="flex-end" gap={2}>
                <Button variant="contained" color="success" type="submit">
                  Update
                </Button>
                <Button variant="outlined" color="error" onClick={handleCancel}>
                  Cancel
                </Button>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
