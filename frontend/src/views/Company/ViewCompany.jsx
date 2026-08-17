import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from "axios";
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';
import { PMS_BL_URL } from 'Constant';
import {
  Grid,
  Button,
  Paper,
  Typography,
  CircularProgress,
  Box,
  Chip,
  Divider,
} from "@mui/material";

const ViewCompany = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompany();
  }, [id]);

  const fetchCompany = async () => {
    try {
      const res = await axios.get(`${PMS_BL_URL}/api/tenant/${id}`);
      setCompany(res.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching company:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!company) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography variant="h6">Company not found</Typography>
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
          View Company
        </MuiTypography>
      </Breadcrumb>

      <Paper sx={{ p: 3, mt: 2 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h6" gutterBottom>
            Company Details
          </Typography>
          <Button variant="contained" color="primary" onClick={() => navigate(`/company/update/${id}`)}>
            Edit
          </Button>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Company Name
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.name || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Display Name
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.displayName || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Business Type
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.businessType || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Status
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Chip 
                label={company.isActive ? 'Active' : 'Inactive'} 
                color={company.isActive ? 'success' : 'default'} 
                size="small"
              />
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6" gutterBottom>
              Contact Information
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Contact Person
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.contactPerson || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Contact Email
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.contactEmail || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Contact Phone
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.contactPhone || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Website
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.website ? (
                <a href={company.website} target="_blank" rel="noopener noreferrer">
                  {company.website}
                </a>
              ) : 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6" gutterBottom>
              Address
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Address Line 1
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.addressLine1 || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Address Line 2
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.addressLine2 || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">
              City
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.city || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">
              State
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.state || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">
              Pincode
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.pincode || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Country
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.country || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6" gutterBottom>
              Tax Information
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">
              GST Number
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.gstNumber || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">
              PAN Number
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.panNumber || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">
              Registration Number
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.registrationNumber || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6" gutterBottom>
              Subscription Details
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">
              Subscription Plan
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.subscriptionPlan || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">
              Start Date
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.subscriptionStart || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">
              End Date
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.subscriptionEnd || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6" gutterBottom>
              System Settings
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">
              Currency Code
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.currencyCode || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">
              Timezone
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.timezone || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">
              Logo URL
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {company.logoUrl ? (
                <a href={company.logoUrl} target="_blank" rel="noopener noreferrer">
                  {company.logoUrl}
                </a>
              ) : 'N/A'}
            </Typography>
          </Grid>
        </Grid>

        <Box sx={{ mt: 3 }}>
          <Button variant="outlined" onClick={() => navigate('/company')}>
            Back to List
          </Button>
        </Box>
      </Paper>
    </>
  );
};

export default ViewCompany;
