import React, { useState, useEffect } from "react";
import { Link, useNavigate } from 'react-router-dom';
import {
  Container,
  Card,
  CardHeader,
  CardContent,
  TextField,
  MenuItem,
  Button,
  Grid,
  Typography,
  Box,
  Select,
  InputLabel,
  FormControl,
  Alert,
  CircularProgress,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';

const FuelSaleForm = () => {
  const navigate = useNavigate();
  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();
  
  const [dispensers, setDispensers] = useState([]);
  const [nozzles, setNozzles] = useState([]);
  const [staff, setStaff] = useState([]);
  const [fuelTypes, setFuelTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    tenantId: user?.tenantId || '',
    branchId: selectedBranch?.id || '',
    dispenserId: "",
    nozzleId: "",
    staffId: "",
    fuelTypeId: "",
    saleDate: new Date().toISOString().slice(0, 16),
    quantity: "",
    pricePerLiter: 0,
    totalAmount: 0,
    openingStock: 0,
    closingStock: 0,
  });

  // 🔹 Load dispensers from backend
  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch(PMS_BL_URL + "/api/dispenser", {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setDispensers(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error fetching dispensers:", err));
  }, []);

  // 🔹 Load nozzles from backend
  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch(PMS_BL_URL + "/api/nozzle", {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setNozzles(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error fetching nozzles:", err));
  }, []);

  // 🔹 Load staff from backend
  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch(PMS_BL_URL + "/api/staff", {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setStaff(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error fetching staff:", err));
  }, []);

  // 🔹 Load fuel types from backend
  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch(PMS_BL_URL + "/api/fuel-type", {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setFuelTypes(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error fetching fuel types:", err));
  }, []);

  // 🔹 Update tenant and branch when auth context changes
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      tenantId: user?.tenantId || prev.tenantId,
      branchId: selectedBranch?.id || prev.branchId,
    }));
  }, [user, selectedBranch]);

  // 🔹 Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    let newFormData = { ...formData, [name]: value };

    // Auto-fill fuel type when nozzle is selected
    if (name === "nozzleId") {
      const selectedNozzle = nozzles.find((n) => n.id == value);
      if (selectedNozzle) {
        newFormData.fuelTypeId = selectedNozzle.fuelType;
        newFormData.dispenserId = selectedNozzle.dispenserId;
        // Fetch current price for this fuel type
        fetchCurrentPrice(selectedNozzle.fuelType);
        
        // Check if nozzle has assigned staff and auto-select if matches current staff
        if (selectedNozzle.assignedStaffId) {
          newFormData.staffId = selectedNozzle.assignedStaffId.toString();
        }
      }
    }

    // Calculate total amount
    const quantity = parseFloat(newFormData.quantity || 0);
    const pricePerLiter = parseFloat(newFormData.pricePerLiter || 0);
    const totalAmount = quantity * pricePerLiter;

    newFormData.totalAmount = totalAmount;

    // Calculate closing stock
    if (quantity > 0 && newFormData.openingStock > 0) {
      newFormData.closingStock = parseFloat(newFormData.openingStock || 0) - quantity;
    }

    setFormData(newFormData);
  };

  const fetchCurrentPrice = async (fuelType) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${PMS_BL_URL}/api/fuel-prices/current?fuelType=${fuelType}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const price = await res.json();
        setFormData(prev => ({
          ...prev,
          pricePerLiter: price || 0,
        }));
      }
    } catch (err) {
      console.error("Error fetching current price:", err);
    }
  };

  // 🔹 Save Fuel Sale
  const handleSave = async () => {
    // Validate branch selection
    if (!selectedBranch?.id) {
      setError('Please select a branch from the dropdown before recording a sale.');
      return;
    }

    // Validate staff assignment to nozzle
    const selectedNozzle = nozzles.find((n) => n.id == formData.nozzleId);
    if (selectedNozzle && selectedNozzle.assignedStaffId) {
      if (formData.staffId != selectedNozzle.assignedStaffId.toString()) {
        setError('Selected staff is not authorized to operate this nozzle. Please select the assigned staff or contact administrator.');
        return;
      }
    }

    setLoading(true);
    setError(null);

    const payload = {
      ...formData,
      saleDate: new Date(formData.saleDate).toISOString(),
      tenantId: user?.tenantId,
      branchId: selectedBranch?.id,
    };

    const token = localStorage.getItem('token');
    try {
      const response = await fetch(PMS_BL_URL + "/api/fuel-sales", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to save fuel sale: ${errorText}`);
      }

      showToast("Fuel sale recorded successfully!", 'success');
      handleReset();
    } catch (err) {
      console.error("Error saving fuel sale:", err);
      setError(err.message);
      showToast("Error recording fuel sale. Please try again.", 'error');
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Reset Form
  const handleReset = () => {
    setFormData({
      tenantId: user?.tenantId || '',
      branchId: selectedBranch?.id || '',
      dispenserId: "",
      nozzleId: "",
      staffId: "",
      fuelTypeId: "",
      saleDate: new Date().toISOString().slice(0, 16),
      quantity: "",
      pricePerLiter: 0,
      totalAmount: 0,
      openingStock: 0,
      closingStock: 0,
    });
    setError(null);
  };

  // 🔹 Cancel
  const handleCancel = () => {
    window.history.back();
  };

  return (
    <>
      <Breadcrumb > 
        <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Sale 
        </MuiTypography>
      </Breadcrumb>
  
      <Card>
        <CardHeader title="Fuel Sale" />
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

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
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
                      {nozzle.nozzleNumber} - {nozzle.nozzleName} ({nozzle.fuelType})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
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
                      {staffMember.firstName} {staffMember.lastName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Sale Date"
                name="saleDate"
                type="datetime-local"
                value={formData.saleDate}
                onChange={handleChange}
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Quantity (Liters)"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                type="number"
                inputProps={{ min: 0, step: 0.01 }}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Price per Liter"
                name="pricePerLiter"
                value={formData.pricePerLiter}
                InputProps={{ readOnly: true }}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Opening Stock (Liters)"
                name="openingStock"
                value={formData.openingStock}
                onChange={handleChange}
                type="number"
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Closing Stock (Liters)"
                name="closingStock"
                value={formData.closingStock}
                InputProps={{ readOnly: true }}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6">
                Total Amount: ₹{formData.totalAmount.toFixed(2)}
              </Typography>
            </Grid>

            <Grid item xs={12} display="flex" justifyContent="space-between">
              <Button 
                variant="contained" 
                color="primary" 
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Save'}
              </Button>
              <Button variant="outlined" color="secondary" onClick={handleReset} disabled={loading}>
                Reset
              </Button>
              <Button variant="text" color="error" onClick={handleCancel} disabled={loading}>
                Cancel
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </>
  );
};

export default FuelSaleForm;
