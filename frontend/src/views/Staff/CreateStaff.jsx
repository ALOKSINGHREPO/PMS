import React , { useState, useEffect } from 'react';
import { Link , useNavigate  } from 'react-router-dom';
import {
  TextField,
  Button,
  Grid,
  Box,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  RadioGroup,
  FormControlLabel,
  Radio,
  Switch,
  Card,
  CardHeader,
  CardContent,
  Divider,
  Typography,
} from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import axios from "axios";
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';
import { PMS_BL_URL } from 'Constant';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
// project import

export default function CreateStaff() {

   const navigate = useNavigate();
   const { showToast } = useToast();
   const { user, selectedBranch } = useAuth();

    const [formData, setFormData] = useState({
    tenant_id: user?.tenantId || "",
    branch_id: selectedBranch?.id || "",
    team_id: "",
    position_id: "",
    name: "",
    role: "",
    phone: "",
    email: "",
    address: "",
    gender: "",
    date_of_birth: "",
    date_of_joining: "",
    salary: "",
    is_active: true,
    shift: "",
    aadhaar_number: "",
    photo_url: "",
    allowLogin: false,
    username: "",
    password: "",
  });

  const [roles, setRoles] = useState([]);

  useEffect(() => {
    fetchRoles();
    if (user?.tenantId || selectedBranch?.id) {
      setFormData((prev) => ({
        ...prev,
        tenant_id: user?.tenantId || prev.tenant_id,
        branch_id: selectedBranch?.id || prev.branch_id,
      }));
    }
  }, [user, selectedBranch]);

  const fetchRoles = async () => {
    try {
      const res = await axios.get(`${PMS_BL_URL}/api/roles`);
      const data = res.data;
      setRoles(Array.isArray(data) ? data : (data?.content || []));
    } catch (error) {
      console.error('Error fetching roles', error);
    }
  };

  const getAllowedRoles = () => {
    const userRole = user?.role?.toUpperCase();
    const hierarchy = ["ATTENDANT", "MANAGER", "TENANT_OWNER", "ADMIN"];
    const userIndex = hierarchy.indexOf(userRole);
    if (userIndex === -1) return [];
    return roles.filter((role) => {
      const roleName = role.name?.toUpperCase();
      const roleIndex = hierarchy.indexOf(roleName);
      // Staff can only be created with a role below the logged-in user's role.
      return roleIndex !== -1 && roleIndex < userIndex;
    });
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

    if (!selectedBranch?.id) {
      showToast("Please select a branch from the dropdown", "error");
      return;
    }

    // Transform form data to match backend DTO field names
    const payload = {
      tenantId: formData.tenant_id,
      branchId: formData.branch_id,
      teamId: formData.team_id,
      positionId: formData.position_id,
      name: formData.name,
      role: formData.role,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
      gender: formData.gender,
      dateOfBirth: formData.date_of_birth,
      dateOfJoining: formData.date_of_joining,
      salary: formData.salary ? parseFloat(formData.salary) : null,
      isActive: formData.is_active,
      shift: formData.shift,
      aadhaarNumber: formData.aadhaar_number,
      photoUrl: formData.photo_url,
      allowLogin: formData.allowLogin,
      username: formData.username,
      password: formData.password,
    };

    try {
      await axios.post(PMS_BL_URL +"/api/staff", payload);
      showToast("Staff saved successfully!", "success");
      navigate("/");
    } catch (error) {
      console.error("Error saving staff:", error);
      showToast("Failed to save staff", "error");
    }
  };

  const handleReset = () => {
    setFormData({
      tenant_id: user?.tenantId || "",
      branch_id: selectedBranch?.id || "",
      team_id: "",
      position_id: "",
      name: "",
      role: "",
      phone: "",
      email: "",
      address: "",
      gender: "",
      date_of_birth: "",
      date_of_joining: "",
      salary: "",
      is_active: true,
      shift: "",
      aadhaar_number: "",
      photo_url: "",
      allowLogin: false,
      username: "",
      password: "",
    });
  };

  // Cancel (go back without saving)
  const handleCancel = () => {
    navigate("/staff/staff-details"); // redirect to staff list
  };
  
  
  return (
    <>   
      <Breadcrumb > 
          <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
            Home
          </MuiTypography>
          <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Create New Staff 
          </MuiTypography>
      </Breadcrumb>
      
      <Button
        component={Link}
        to="/staff/staff-details"
        variant="outlined"
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2 }}
      >
        Back
      </Button>
      
      <Card>
        <CardContent>
          
            <h2>Create Staff</h2>

            <Box sx={{ mb: 3, p: 2, bgcolor: 'background.default', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Selected Branch
              </Typography>
              <Typography variant="h6" color={selectedBranch ? 'primary' : 'error'}>
                {selectedBranch ? selectedBranch.branchName : 'No branch selected - Please select a branch from the dropdown'}
              </Typography>
            </Box>

            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                {/* Row 1 */}
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    fullWidth
                    required
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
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
                      {getAllowedRoles().map((role) => (
                        <MenuItem key={role.id} value={role.name}>
                          {role.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>

                {/* Row 2 */}
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    fullWidth
                    multiline
                    rows={2}
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth>
                    <InputLabel>Gender</InputLabel>
                    <Select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                    >
                      <MenuItem value="Male">Male</MenuItem>
                      <MenuItem value="Female">Female</MenuItem>
                      <MenuItem value="Other">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {/* Row 3 */}
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Date of Birth"
                    name="date_of_birth"
                    type="date"
                    value={formData.date_of_birth}
                    onChange={handleChange}
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Date of Joining"
                    name="date_of_joining"
                    type="date"
                    value={formData.date_of_joining}
                    onChange={handleChange}
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Salary"
                    name="salary"
                    type="number"
                    value={formData.salary}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>

                {/* Row 4 */}
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth>
                    <InputLabel>Shift</InputLabel>
                    <Select
                      name="shift"
                      value={formData.shift}
                      onChange={handleChange}
                    >
                      <MenuItem value="Morning">Morning</MenuItem>
                      <MenuItem value="Evening">Evening</MenuItem>
                      <MenuItem value="Night">Night</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Aadhaar Number"
                    name="aadhaar_number"
                    value={formData.aadhaar_number}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Photo URL"
                    name="photo_url"
                    value={formData.photo_url}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>

                {/* Row 5 */}
                <Grid item xs={12} sm={4}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.is_active}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            is_active: e.target.checked,
                          })
                        }
                      />
                    }
                    label="Active"
                  />
                </Grid>

                {/* Row 6 - Login Access (Tenant Owner / Admin only) */}
                {["TENANT_OWNER", "ADMIN"].includes(user?.role?.toUpperCase()) && (
                  <Grid item xs={12} sm={4}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.allowLogin}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              allowLogin: e.target.checked,
                            })
                          }
                        />
                      }
                      label="Allow Login Access"
                    />
                  </Grid>
                )}

                {formData.allowLogin && ["TENANT_OWNER", "ADMIN"].includes(user?.role?.toUpperCase()) && (
                  <>
                    <Grid item xs={12} sm={4}>
                      <TextField
                        label="Username"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        fullWidth
                        required={formData.allowLogin}
                      />
                    </Grid>

                    <Grid item xs={12} sm={4}>
                      <TextField
                        label="Password"
                        name="password"
                        type="password"
                        value={formData.password}
                        onChange={handleChange}
                        fullWidth
                        required={formData.allowLogin}
                      />
                    </Grid>
                  </>
                )}

                {/* Buttons Row */}
                <Grid item xs={12} display="flex" justifyContent="flex-end" gap={2}>
                  <Button variant="contained" color="success" type="submit">
                    Save
                  </Button>
                  <Button variant="outlined" color="warning" onClick={handleReset}>
                    Reset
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

