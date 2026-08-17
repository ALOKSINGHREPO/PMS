import React, { useEffect, useState } from "react";
import { useParams, Link , useNavigate } from "react-router-dom";
import { PMS_BL_URL } from "Constant";
import {
  Grid,
  TextField,
  Button,
  Paper,
  Card,
  CardContent,
  Box,
  MenuItem,
  FormControlLabel,
  Checkbox,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import axios from "axios";
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';
import { useToast } from '../../contexts/ToastContext.jsx';


export default function UpdateStaff() {
  const { id } = useParams(); // staff id from URL
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [staff, setStaff] = useState({
    tenant_id: "",
    branch_id: "",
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
  });

  const [roles, setRoles] = useState([]);

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const res = await axios.get(`${PMS_BL_URL}/api/roles`);
      const data = res.data;
      setRoles(Array.isArray(data) ? data : (data?.content || []));
    } catch (error) {
      console.error('Error fetching roles', error);
    }
  };

  // 🔹 Fetch existing staff details
  useEffect(() => {
    axios
      .get(PMS_BL_URL+`/api/staff/${id}`)
      .then((res) => setStaff(res.data))
      .catch((err) => console.error("Error loading staff", err));
  }, [id]);

  // 🔹 Handle input change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setStaff((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // 🔹 Update staff API call
  const handleSubmit = (e) => {
    e.preventDefault();
    axios
      .put(`${PMS_BL_URL}/api/staff/${id}`, staff)
      .then(() => {
        showToast("Staff updated successfully", "success");
        navigate("/staff"); // back to list
      })
      .catch((err) => {
        console.error("Error updating staff", err);
        showToast("Failed to update staff", "error");
      });
  };

  const handleCancel = () => navigate("/staff");

  return (
    <>
        <Breadcrumb > 
          <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
            Home
          </MuiTypography>
          <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Update Staff 
          </MuiTypography>
        </Breadcrumb>
        <Card>
            <CardContent>
                <Box sx={{ p: 2 }}>
                    <h2>Update Staff</h2>
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={2}>
                        {/* Name */}
                        <Grid item xs={12} sm={4}>
                            <TextField
                            fullWidth
                            label="Name"
                            name="name"
                            value={staff.name}
                            onChange={handleChange}
                            required
                            />
                        </Grid>

                        {/* Role */}
                        <Grid item xs={12} sm={4}>
                            <FormControl fullWidth>
                                <InputLabel>Role</InputLabel>
                                <Select
                                    label="Role"
                                    name="role"
                                    value={staff.role}
                                    onChange={handleChange}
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

                        {/* Phone */}
                        <Grid item xs={12} sm={4}>
                            <TextField
                            fullWidth
                            label="Phone"
                            name="phone"
                            value={staff.phone}
                            onChange={handleChange}
                            />
                        </Grid>

                        {/* Email */}
                        <Grid item xs={12} sm={4}>
                            <TextField
                            fullWidth
                            label="Email"
                            name="email"
                            value={staff.email}
                            onChange={handleChange}
                            />
                        </Grid>

                        {/* Gender */}
                        <Grid item xs={12} sm={4}>
                            <TextField
                            select
                            fullWidth
                            label="Gender"
                            name="gender"
                            value={staff.gender}
                            onChange={handleChange}
                            >
                            <MenuItem value="Male">Male</MenuItem>
                            <MenuItem value="Female">Female</MenuItem>
                            <MenuItem value="Other">Other</MenuItem>
                            </TextField>
                        </Grid>

                        {/* DOB */}
                        <Grid item xs={12} sm={4}>
                            <TextField
                            fullWidth
                            type="date"
                            label="Date of Birth"
                            name="date_of_birth"
                            value={staff.date_of_birth || ""}
                            onChange={handleChange}
                            InputLabelProps={{ shrink: true }}
                            />
                        </Grid>

                        {/* DOJ */}
                        <Grid item xs={12} sm={4}>
                            <TextField
                            fullWidth
                            type="date"
                            label="Date of Joining"
                            name="date_of_joining"
                            value={staff.date_of_joining || ""}
                            onChange={handleChange}
                            InputLabelProps={{ shrink: true }}
                            />
                        </Grid>

                        {/* Salary */}
                        <Grid item xs={12} sm={4}>
                            <TextField
                            fullWidth
                            label="Salary"
                            name="salary"
                            type="number"
                            value={staff.salary}
                            onChange={handleChange}
                            />
                        </Grid>

                        {/* Aadhaar */}
                        <Grid item xs={12} sm={4}>
                            <TextField
                            fullWidth
                            label="Aadhaar Number"
                            name="aadhaar_number"
                            value={staff.aadhaar_number}
                            onChange={handleChange}
                            />
                        </Grid>

                        {/* Shift */}
                        <Grid item xs={12} sm={4}>
                            <TextField
                            fullWidth
                            label="Shift"
                            name="shift"
                            value={staff.shift}
                            onChange={handleChange}
                            />
                        </Grid>

                        {/* Active checkbox */}
                        <Grid item xs={12}>
                            <FormControlLabel
                            control={
                                <Checkbox
                                checked={staff.is_active}
                                onChange={handleChange}
                                name="is_active"
                                />
                            }
                            label="Is Active"
                            />
                        </Grid>

                        {/* Address */}
                        <Grid item xs={12}>
                            <TextField
                            fullWidth
                            multiline
                            rows={3}
                            label="Address"
                            name="address"
                            value={staff.address}
                            onChange={handleChange}
                            />
                        </Grid>

                        {/* Buttons */}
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
                </Box>
            </CardContent>
        </Card>
    </>
  );
}
