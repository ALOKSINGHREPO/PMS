import React, { useState, useEffect } from "react";
import axios from "axios";
import {Link, useNavigate } from "react-router-dom";
import {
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
} from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { PMS_BL_URL } from 'Constant';
import Breadcrumb from 'component/Breadcrumb';
import MuiTypography from '@mui/material/Typography';
import { useToast } from '../../contexts/ToastContext.jsx';

const CreateBranchForm = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [tenants, setTenants] = useState([]);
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
    branchManager : "",
    contactEmail: "",
    contactPhone: "",
    numberOfPumps: "",
    numberOfNozzels:"",
    numberOfTanks:"",
    openingHours:"",
    timezone:"",
    currencyCode:"",
    enableDiscounts:"",
    logoUrl:"",
    isActive: true,
  });

  // ✅ Fetch tenants for dropdown
  useEffect(() => {
    const token = localStorage.getItem('token');
    axios
      .get(PMS_BL_URL+"/api/tenant/getAllTenant", {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
      .then((res) => {
        const data = res.data;
        const tenantsArray = Array.isArray(data) ? data : (data?.content || []);
        console.log('Tenants data:', tenantsArray);
        // Filter out tenants without IDs to avoid duplicate key errors
        const validTenants = tenantsArray.filter(t => t.id != null);
        setTenants(validTenants);
      })
      .catch((err) => console.error("Error fetching tenants:", err));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setBranch({ ...branch, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      await axios.post(PMS_BL_URL+"/api/branch", branch, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      showToast("Branch created successfully", "success");
      navigate("/branch/branch-details"); // redirect to branch list
    } catch (error) {
      console.error("Error saving branch:", error);
      showToast("Error creating branch", "error");
    }
  };

  const handleReset = () => {
    setBranch({
      tenantId: "",
      branchName: "",
      branchCode: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      pincode: "",
      country: "India",
      branchManager : "",
      contactEmail: "",
      contactPhone: "",
      numberOfPumps: "",
      numberOfNozzels:"",
      numberOfTanks:"",
      openingHours:"",
      timezone:"",
      currencyCode:"",
      enableDiscounts:"",
      logoUrl:"",
      isActive: true,
    });
  };

  const handleCancel = () => {
    navigate("/branches"); // go back without saving
  };

  return (
    <>   
      <Container maxWidth="false">
          <Breadcrumb > 
              <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
                Home
              </MuiTypography>
              <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
                Branch 
              </MuiTypography>
          </Breadcrumb>
          
          <Button
            component={Link}
            to="/branches"
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            sx={{ mb: 2 }}
          >
            Back
          </Button>
          
        <Card>
          <CardHeader title="Create new Branch" />
          <CardContent>
            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                {/* Tenant dropdown */}
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel id="tenant-label">Tenant</InputLabel>
                    <Select
                      labelId="tenant-label"
                      name="tenantId"
                      value={branch.tenantId}
                      onChange={handleChange}
                      required
                    >
                      {tenants.map((tenant, index) => (
                        <MenuItem key={`tenant-${index}`} value={tenant.id}>
                          {tenant.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    label="Branch Name"
                    name="branchName"
                    value={branch.branchName}
                    onChange={handleChange}
                    fullWidth
                    required
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    label="Branch Code"
                    name="branchCode"
                    value={branch.branchCode}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    label="Address Line 1"
                    name="addressLine1"
                    value={branch.addressLine1}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    label="Address Line 2"
                    name="addressLine2"
                    value={branch.addressLine2}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    label="City"
                    name="city"
                    value={branch.city}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    label="State"
                    name="state"
                    value={branch.state}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    label="Pincode"
                    name="pincode"
                    value={branch.pincode}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    label="Country"
                    name="country"
                    value={branch.country}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    label="Contact Person"
                    name="branchManager"
                    value={branch.branchManager}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    label="Contact Phone"
                    name="contactPhone"
                    value={branch.contactPhone}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    label="Contact Email"
                    name="contactEmail"
                    value={branch.contactEmail}
                    onChange={handleChange}
                    type="email"
                    fullWidth
                  />
                </Grid>

                {/* Action Buttons */}
                <Grid item xs={12}>
                  <Stack direction="row" spacing={2} justifyContent="flex-end">
                    <Button variant="contained" color="primary" type="submit">
                      Save
                    </Button>
                    <Button variant="outlined" color="warning" onClick={handleReset}>
                      Reset
                    </Button>
                    <Button variant="outlined" color="error" onClick={handleCancel}>
                      Cancel
                    </Button>
                  </Stack>
                </Grid>
              </Grid>
            </form>
        </CardContent>
      </Card>
    </Container>
  </>
  );
};

export default CreateBranchForm;
