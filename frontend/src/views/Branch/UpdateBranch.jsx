import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardHeader,
  CardContent,
  Container,
  Grid,
  MenuItem,
  Select,
  TextField,
  Typography,
  InputLabel,
  FormControl,
  Stack,
  CircularProgress,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import Breadcrumb from 'component/Breadcrumb';
import MuiTypography from '@mui/material/Typography';
import { useToast } from '../../contexts/ToastContext.jsx';

const UpdateBranchForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [branch, setBranch] = useState({
    tenantId: "",
    branchName: "",
    branchCode: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    branchManager: "",
    contactEmail: "",
    contactPhone: "",
    numberOfPumps: "",
    numberOfNozzels: "",
    numberOfTanks: "",
    openingHours: "",
    timezone: "",
    currencyCode: "",
    enableDiscounts: "",
    logoUrl: "",
    isActive: true,
  });

  useEffect(() => {
    fetchTenants();
    fetchBranch();
  }, [id]);

  const fetchTenants = async () => {
    try {
      const res = await axios.get(`${PMS_BL_URL}/api/tenant/getAllTenant`);
      setTenants(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Error fetching tenants:", error);
    }
  };

  const fetchBranch = async () => {
    try {
      const res = await axios.get(`${PMS_BL_URL}/api/branch/${id}`);
      setBranch(res.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching branch:", error);
      showToast("Error loading branch data", "error");
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setBranch({ ...branch, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${PMS_BL_URL}/api/branch/${id}`, branch);
      showToast("Branch updated successfully", "success");
      navigate("/branch/branch-details");
    } catch (error) {
      console.error("Error updating branch:", error);
      showToast("Error updating branch", "error");
    }
  };

  const handleReset = () => {
    fetchBranch();
  };

  const handleCancel = () => {
    navigate("/branch/branch-details");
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
        <MuiTypography component={Link} to="/branch/branch-details" variant="subtitle2" color="primary" className="link-breadcrumb">
          Branch
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Update Branch
        </MuiTypography>
      </Breadcrumb>

      <Card>
        <CardHeader title="Update Branch" />
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Tenant</InputLabel>
                  <Select
                    name="tenantId"
                    value={branch.tenantId}
                    onChange={handleChange}
                    label="Tenant"
                    required
                  >
                    {tenants.map((tenant) => (
                      <MenuItem key={tenant.id} value={tenant.id}>
                        {tenant.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Branch Name"
                  name="branchName"
                  value={branch.branchName}
                  onChange={handleChange}
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Branch Code"
                  name="branchCode"
                  value={branch.branchCode}
                  onChange={handleChange}
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Branch Manager"
                  name="branchManager"
                  value={branch.branchManager}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Contact Email"
                  name="contactEmail"
                  value={branch.contactEmail}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Contact Phone"
                  name="contactPhone"
                  value={branch.contactPhone}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Address Line 1"
                  name="addressLine1"
                  value={branch.addressLine1}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Address Line 2"
                  name="addressLine2"
                  value={branch.addressLine2}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="City"
                  name="city"
                  value={branch.city}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="State"
                  name="state"
                  value={branch.state}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Pincode"
                  name="pincode"
                  value={branch.pincode}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Number of Pumps"
                  name="numberOfPumps"
                  value={branch.numberOfPumps}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Number of Nozzles"
                  name="numberOfNozzels"
                  value={branch.numberOfNozzels}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Number of Tanks"
                  name="numberOfTanks"
                  value={branch.numberOfTanks}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Opening Hours"
                  name="openingHours"
                  value={branch.openingHours}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Timezone"
                  name="timezone"
                  value={branch.timezone}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Currency Code"
                  name="currencyCode"
                  value={branch.currencyCode}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Logo URL"
                  name="logoUrl"
                  value={branch.logoUrl}
                  onChange={handleChange}
                />
              </Grid>
            </Grid>

            <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
              <Button type="submit" variant="contained" color="primary">
                Update
              </Button>
              <Button variant="outlined" onClick={handleReset}>
                Reset
              </Button>
              <Button variant="outlined" color="error" onClick={handleCancel}>
                Cancel
              </Button>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </>
  );
};

export default UpdateBranchForm;
