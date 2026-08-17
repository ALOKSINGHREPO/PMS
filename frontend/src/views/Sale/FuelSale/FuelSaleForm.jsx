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
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';

const FuelSaleForm = () => {
  const navigate = useNavigate();
  const [dispensers, setDispensers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [fuelTypes, setFuelTypes] = useState([]);
  const [formData, setFormData] = useState({
    tenantId: 1,
    branchId: 1,
    dispenserId: "",
    staffId: "",
    fuelTypeId: "",
    saleDate: new Date().toISOString(),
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
      .then((data) => setDispensers(data))
      .catch((err) => console.error("Error fetching dispensers:", err));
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
      .then((data) => setStaff(data))
      .catch((err) => console.error("Error fetching staff:", err));
  }, []);

  // 🔹 Load fuel types from backend (using products with fuel category)
  useEffect(() => {
    fetch(PMS_BL_URL + "/api/products/1/1/ACTIVE?status=ACTIVE")
      .then((res) => res.json())
      .then((data) => {
        // Filter for fuel products only
        const fuelProducts = data.filter(product => product.category === 'FUEL');
        setFuelTypes(fuelProducts);
      })
      .catch((err) => console.error("Error fetching fuel types:", err));
  }, []);

  // 🔹 Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    let newFormData = { ...formData, [name]: value };

    if (name === "fuelTypeId") {
      const fuelType = fuelTypes.find((f) => f.productId == value);
      if (fuelType) {
        newFormData.pricePerLiter = fuelType.unitPrice || 0;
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

  // 🔹 Save Fuel Sale
  const handleSave = () => {
    const payload = {
      ...formData,
      saleDate: new Date(formData.saleDate).toISOString(),
    };

    fetch(PMS_BL_URL + "/api/fuel-sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error('Network response was not ok');
        }
        return res.json();
      })
      .then((data) => {
        alert("Fuel sale recorded successfully!");
        handleReset();
      })
      .catch((err) => {
        console.error("Error saving fuel sale:", err);
        alert("Error recording fuel sale. Please try again.");
      });
  };

  // 🔹 Reset Form
  const handleReset = () => {
    setFormData({
      tenantId: 1,
      branchId: 1,
      dispenserId: "",
      staffId: "",
      fuelTypeId: "",
      saleDate: new Date().toISOString(),
      quantity: "",
      pricePerLiter: 0,
      totalAmount: 0,
      openingStock: 0,
      closingStock: 0,
    });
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
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                select
                fullWidth
                label="Select Fuel Dispenser"
                name="dispenserId"
                value={formData.dispenserId}
                onChange={handleChange}
              >
                {dispensers.map((dispenser) => (
                  <MenuItem key={dispenser.id} value={dispenser.id}>
                    {dispenser.name} - {dispenser.dispenserCode}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <TextField
                select
                fullWidth
                label="Select Staff"
                name="staffId"
                value={formData.staffId}
                onChange={handleChange}
              >
                {staff.map((staffMember) => (
                  <MenuItem key={staffMember.id} value={staffMember.id}>
                    {staffMember.firstName} {staffMember.lastName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <TextField
                select
                fullWidth
                label="Select Fuel Type"
                name="fuelTypeId"
                value={formData.fuelTypeId}
                onChange={handleChange}
              >
                {fuelTypes.map((fuelType) => (
                  <MenuItem key={fuelType.productId} value={fuelType.productId}>
                    {fuelType.productName} ({fuelType.productCode})
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Sale Date"
                name="saleDate"
                type="datetime-local"
                value={formData.saleDate.slice(0, 16)} // Format for datetime-local input
                onChange={handleChange}
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Quantity (Liters)"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                type="number"
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Price per Liter"
                name="pricePerLiter"
                value={formData.pricePerLiter}
                InputProps={{ readOnly: true }}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={6}>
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

            <Grid item xs={6}>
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
              <Button variant="contained" color="primary" onClick={handleSave}>
                Save
              </Button>
              <Button variant="outlined" color="secondary" onClick={handleReset}>
                Reset
              </Button>
              <Button variant="text" color="error" onClick={handleCancel}>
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
