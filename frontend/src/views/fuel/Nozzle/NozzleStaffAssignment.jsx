import React, { useState, useEffect } from "react";
import { Link } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardContent,
  TextField,
  MenuItem,
  Button,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Select,
  InputLabel,
  FormControl,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import MuiTypography from '@mui/material/Typography';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

const NozzleStaffAssignment = () => {
  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();
  
  const [nozzles, setNozzles] = useState([]);
  const [staff, setStaff] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    nozzleId: '',
    staffId: '',
  });

  useEffect(() => {
    if (selectedBranch?.id) {
      fetchData();
    }
  }, [selectedBranch]);

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    try {
      const [nozzlesRes, staffRes] = await Promise.all([
        fetch(`${PMS_BL_URL}/api/nozzle?branchId=${selectedBranch.id}`, {
          headers: { 'Authorization': `Bearer ${token}` },
        }),
        fetch(`${PMS_BL_URL}/api/staff?branchId=${selectedBranch.id}`, {
          headers: { 'Authorization': `Bearer ${token}` },
        }),
      ]);

      const nozzlesData = await nozzlesRes.json();
      const staffData = await staffRes.json();

      setNozzles(Array.isArray(nozzlesData) ? nozzlesData : []);
      setStaff(Array.isArray(staffData) ? staffData : []);

      // Build assignments from nozzle data
      const assignmentList = nozzlesData
        .filter(n => n.assignedStaffId)
        .map(n => ({
          nozzleId: n.id,
          nozzleName: n.nozzleName,
          nozzleNumber: n.nozzleNumber,
          staffId: n.assignedStaffId,
          staffName: staffData.find(s => s.id === n.assignedStaffId)?.name || 'Unknown',
        }));
      setAssignments(assignmentList);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Failed to load data");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleAssign = async () => {
    if (!formData.nozzleId || !formData.staffId) {
      setError("Please select both nozzle and staff");
      return;
    }

    setLoading(true);
    setError(null);

    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${PMS_BL_URL}/api/nozzle/${formData.nozzleId}/assign-staff`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          staffId: formData.staffId,
          tenantId: user?.tenantId,
          branchId: selectedBranch?.id,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to assign staff: ${errorText}`);
      }

      showToast("Staff assigned to nozzle successfully!", 'success');
      setFormData({ nozzleId: '', staffId: '' });
      fetchData();
    } catch (err) {
      console.error("Error assigning staff:", err);
      setError(err.message);
      showToast("Failed to assign staff", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveAssignment = async (nozzleId) => {
    setLoading(true);
    setError(null);

    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${PMS_BL_URL}/api/nozzle/${nozzleId}/remove-staff`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          tenantId: user?.tenantId,
          branchId: selectedBranch?.id,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to remove assignment: ${errorText}`);
      }

      showToast("Staff assignment removed successfully!", 'success');
      fetchData();
    } catch (err) {
      console.error("Error removing assignment:", err);
      setError(err.message);
      showToast("Failed to remove assignment", 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Breadcrumb>
        <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Nozzle Staff Assignment
        </MuiTypography>
      </Breadcrumb>

      <Card>
        <CardHeader title="Nozzle Staff Assignment" />
        <CardContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box sx={{ mb: 3, p: 2, bgcolor: 'background.default', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Selected Branch
            </Typography>
            <Typography variant="h6" color={selectedBranch ? 'primary' : 'error'}>
              {selectedBranch ? selectedBranch.branchName : 'No branch selected - Please select a branch from the dropdown above'}
            </Typography>
          </Box>

          <Grid container spacing={2} sx={{ mb: 4 }}>
            <Grid item xs={12} md={5}>
              <FormControl fullWidth required>
                <InputLabel>Select Nozzle</InputLabel>
                <Select
                  name="nozzleId"
                  value={formData.nozzleId}
                  onChange={handleChange}
                  label="Select Nozzle"
                >
                  <MenuItem value="">Select Nozzle</MenuItem>
                  {nozzles.map((nozzle) => (
                    <MenuItem key={nozzle.id} value={nozzle.id}>
                      {nozzle.nozzleName} ({nozzle.nozzleNumber})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={5}>
              <FormControl fullWidth required>
                <InputLabel>Select Staff</InputLabel>
                <Select
                  name="staffId"
                  value={formData.staffId}
                  onChange={handleChange}
                  label="Select Staff"
                >
                  <MenuItem value="">Select Staff</MenuItem>
                  {staff.map((staffMember) => (
                    <MenuItem key={staffMember.id} value={staffMember.id}>
                      {staffMember.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={2}>
              <Button 
                variant="contained" 
                color="primary" 
                onClick={handleAssign}
                disabled={loading}
                fullWidth
                sx={{ height: '56px' }}
              >
                {loading ? <CircularProgress size={24} /> : 'Assign'}
              </Button>
            </Grid>
          </Grid>

          <Typography variant="h6" gutterBottom>Current Assignments</Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Nozzle</TableCell>
                  <TableCell>Nozzle Number</TableCell>
                  <TableCell>Assigned Staff</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {assignments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      No assignments found
                    </TableCell>
                  </TableRow>
                ) : (
                  assignments.map((assignment, index) => (
                    <TableRow key={index}>
                      <TableCell>{assignment.nozzleName}</TableCell>
                      <TableCell>{assignment.nozzleNumber}</TableCell>
                      <TableCell>{assignment.staffName}</TableCell>
                      <TableCell align="right">
                        <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          onClick={() => handleRemoveAssignment(assignment.nozzleId)}
                          disabled={loading}
                        >
                          Remove
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </>
  );
};

export default NozzleStaffAssignment;
