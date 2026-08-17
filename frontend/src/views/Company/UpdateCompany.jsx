import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from "axios";
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';
import { PMS_BL_URL } from 'Constant';
import { useToast } from '../../contexts/ToastContext.jsx';
import {
  Grid,
  TextField,
  Button,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Paper,
  Typography,
  CircularProgress,
  Box,
} from "@mui/material";

const UpdateCompany = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    displayName: "",
    businessType: "Petrol Pump",
    contactPerson: "",
    contactEmail: "",
    contactPhone: "",
    website: "",
    gstNumber: "",
    panNumber: "",
    registrationNumber: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    subscriptionPlan: "Basic",
    subscriptionStart: "",
    subscriptionEnd: "",
    isActive: true,
    currencyCode: "INR",
    timezone: "Asia/Kolkata",
    logoUrl: "",
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompany();
  }, [id]);

  const fetchCompany = async () => {
    try {
      const res = await axios.get(`${PMS_BL_URL}/api/tenant/${id}`);
      setFormData(res.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching company:", error);
      showToast("Error loading company data", "error");
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${PMS_BL_URL}/api/tenant/${id}`, formData);
      showToast("Company updated successfully!", "success");
      setTimeout(() => navigate("/company"), 2000);
    } catch (error) {
      showToast("Error updating company", "error");
      console.error(error);
    }
  };

  const handleReset = () => {
    fetchCompany();
  };

  const handleCancel = () => {
    navigate("/company");
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <Breadcrumb>
        <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </MuiTypography>
        <MuiTypography component={Link} to="/company" variant="subtitle2" color="primary" className="link-breadcrumb">
          Company
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Update Company
        </MuiTypography>
      </Breadcrumb>

      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="h6" gutterBottom>
          Update Company
        </Typography>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Tenant Name" name="name" value={formData.name} onChange={handleChange} required />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Display Name" name="displayName" value={formData.displayName} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField select fullWidth label="Business Type" name="businessType" value={formData.businessType} onChange={handleChange}>
                <MenuItem value="Petrol Pump">Petrol Pump</MenuItem>
                <MenuItem value="CNG Station">CNG Station</MenuItem>
                <MenuItem value="Mixed">Mixed</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Contact Person" name="contactPerson" value={formData.contactPerson} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth type="email" label="Contact Email" name="contactEmail" value={formData.contactEmail} onChange={handleChange} required />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Contact Phone" name="contactPhone" value={formData.contactPhone} onChange={handleChange} />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Address Line 1" name="addressLine1" value={formData.addressLine1} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Address Line 2" name="addressLine2" value={formData.addressLine2} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="City" name="city" value={formData.city} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="State" name="state" value={formData.state} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Pincode" name="pincode" value={formData.pincode} onChange={handleChange} />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField select fullWidth label="Subscription Plan" name="subscriptionPlan" value={formData.subscriptionPlan} onChange={handleChange}>
                <MenuItem value="Free">Free</MenuItem>
                <MenuItem value="Basic">Basic</MenuItem>
                <MenuItem value="Pro">Pro</MenuItem>
                <MenuItem value="Enterprise">Enterprise</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField type="date" fullWidth label="Start Date" name="subscriptionStart" InputLabelProps={{ shrink: true }} value={formData.subscriptionStart} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField type="date" fullWidth label="End Date" name="subscriptionEnd" InputLabelProps={{ shrink: true }} value={formData.subscriptionEnd} onChange={handleChange} />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField fullWidth label="GST Number" name="gstNumber" value={formData.gstNumber} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="PAN Number" name="panNumber" value={formData.panNumber} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Registration Number" name="registrationNumber" value={formData.registrationNumber} onChange={handleChange} />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Website" name="website" value={formData.website} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Timezone" name="timezone" value={formData.timezone} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Currency Code" name="currencyCode" value={formData.currencyCode} onChange={handleChange} />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Logo URL" name="logoUrl" value={formData.logoUrl} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControlLabel control={<Checkbox checked={formData.isActive} onChange={handleChange} name="isActive" />} label="Active" />
            </Grid>
          </Grid>

          <Grid container justifyContent="flex-end" spacing={2} sx={{ mt: 2 }}>
            <Grid item>
              <Button variant="contained" color="primary" type="submit">
                Update
              </Button>
            </Grid>
            <Grid item>
              <Button variant="outlined" color="secondary" onClick={handleReset}>
                Reset
              </Button>
            </Grid>
            <Grid item>
              <Button variant="outlined" color="error" onClick={handleCancel}>
                Cancel
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </>
  );
};

export default UpdateCompany;
