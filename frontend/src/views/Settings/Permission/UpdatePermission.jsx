import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  TextField,
  Button,
  Grid,
  Box,
  Card,
  CardContent,
  Switch,
  FormControlLabel,
} from '@mui/material';
import axios from 'axios';
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';
import { PMS_BL_URL } from 'Constant';
import { useToast } from '../../../contexts/ToastContext.jsx';

export default function UpdatePermission() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    module: '',
    isActive: true,
  });

  useEffect(() => {
    fetchPermission();
  }, [id]);

  const fetchPermission = async () => {
    try {
      const res = await axios.get(`${PMS_BL_URL}/api/permissions/${id}`);
      setFormData(res.data);
    } catch (error) {
      console.error('Error loading permission', error);
    }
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
    try {
      await axios.put(`${PMS_BL_URL}/api/permissions/${id}`, formData);
      showToast('Permission updated successfully!', 'success');
      navigate('/settings/permission');
    } catch (error) {
      console.error('Error updating permission:', error);
      showToast('Failed to update permission', 'error');
    }
  };

  const handleCancel = () => {
    navigate('/settings/permission');
  };

  return (
    <>
      <Breadcrumb>
        <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Permission Management
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Update Permission
        </MuiTypography>
      </Breadcrumb>
      <Card>
        <CardContent>
          <h2>Update Permission</h2>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Permission Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  fullWidth
                  required
                  placeholder="e.g., view_dashboard"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Module"
                  name="module"
                  value={formData.module}
                  onChange={handleChange}
                  fullWidth
                  placeholder="e.g., dashboard, staff, user"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="Description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  fullWidth
                  placeholder="e.g., Allows viewing the dashboard"
                />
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
