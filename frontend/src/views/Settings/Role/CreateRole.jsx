import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  TextField,
  Button,
  Grid,
  Box,
  Card,
  CardContent,
  Switch,
  FormControlLabel,
  Checkbox,
  FormControl,
  InputLabel,
  ListItemText,
  Select,
  MenuItem,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import axios from 'axios';
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';
import { PMS_BL_URL } from 'Constant';
import { useToast } from '../../../contexts/ToastContext.jsx';

export default function CreateRole() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true,
  });

  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [availablePermissions, setAvailablePermissions] = useState([]);

  useEffect(() => {
    fetchPermissions();
  }, []);

  const fetchPermissions = async () => {
    try {
      const res = await axios.get(`${PMS_BL_URL}/api/permissions`);
      const data = res.data;
      setAvailablePermissions(Array.isArray(data) ? data : (data?.content || []));
    } catch (error) {
      console.error('Error fetching permissions', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handlePermissionChange = (event) => {
    const value = event.target.value;
    setSelectedPermissions(typeof value === 'string' ? value.split(',') : value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const roleRes = await axios.post(`${PMS_BL_URL}/api/roles`, formData);
      const roleId = roleRes.data.id;
      
      if (selectedPermissions.length > 0) {
        await axios.post(`${PMS_BL_URL}/api/roles/${roleId}/permissions`, selectedPermissions);
      }
      
      showToast('Role created successfully!', 'success');
      navigate('/settings/role');
    } catch (error) {
      console.error('Error creating role:', error);
      showToast('Failed to create role', 'error');
    }
  };

  const handleCancel = () => {
    navigate('/settings/role');
  };

  return (
    <>
      <Breadcrumb>
        <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Role Management
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Create Role
        </MuiTypography>
      </Breadcrumb>
      
      <Button
        component={Link}
        to="/settings/role"
        variant="outlined"
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2 }}
      >
        Back
      </Button>
      
      <Card>
        <CardContent>
          <h2>Create Role</h2>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Role Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  fullWidth
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Permissions</InputLabel>
                  <Select
                    multiple
                    value={selectedPermissions}
                    onChange={handlePermissionChange}
                    renderValue={(selected) => selected.map(id => {
                      const perm = availablePermissions.find(p => p.id === id);
                      return perm ? perm.name : id;
                    }).join(', ')}
                  >
                    {availablePermissions.map((permission) => (
                      <MenuItem key={permission.id} value={permission.id}>
                        <Checkbox checked={selectedPermissions.indexOf(permission.id) > -1} />
                        <ListItemText primary={permission.name} secondary={permission.description} />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.isActive}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isActive: e.target.checked,
                        })
                      }
                    />
                  }
                  label="Active"
                />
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
    </>
  );
}
