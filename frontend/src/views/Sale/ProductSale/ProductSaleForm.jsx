import React, { useState, useEffect } from "react";
import { Link , useNavigate  } from 'react-router-dom';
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
// project import
import Breadcrumb from 'component/Breadcrumb';



const ProductSaleForm = () => {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    productId: "",
    quantity: "",
    unitPrice: 0,
    taxRate: 0,
    discount: 0,
    unitOfMeasure: "",
    subtotal: 0,
    taxAmount: 0,
    total: 0,
  });

  // 🔹 Load products from backend
  useEffect(() => {
    fetch(PMS_BL_URL+"/api/products/1/1/{status}?status=ACTIVE")
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error("Error fetching products:", err));
  }, []);

  // 🔹 Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    let newFormData = { ...formData, [name]: value };

    if (name === "productId") {
      const product = products.find((p) => p.productId == value); // loose compare works
      if (product) {
        newFormData.unitPrice = product.unitPrice;
        newFormData.taxRate = product.taxRate;
        newFormData.unitOfMeasure = product.unitOfMeasure;
      }
    }

    // Calculate subtotal, tax, total
    const qty = parseFloat(newFormData.quantity || 0);
    const price = parseFloat(newFormData.unitPrice || 0);
    const discount = parseFloat(newFormData.discount || 0);
    const taxRate = parseFloat(newFormData.taxRate || 0);

    const subtotal = qty * price;
    const taxAmount = ((subtotal - discount) * taxRate) / 100;
    const total = subtotal - discount + taxAmount;

    newFormData.subtotal = subtotal;
    newFormData.taxAmount = taxAmount;
    newFormData.total = total;

    setFormData(newFormData);
  };

  // 🔹 Save Sale
  const handleSave = () => {
    fetch(PMS_BL_URL+"/api/product-sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    })
      .then((res) => res.json())
      .then((data) => {
        alert("Sale saved successfully!");
        window.open(PMS_BL_URL+"/api/product-sales/${data.saleId}/receipt", "_blank");
        handleReset();
      })
      .catch((err) => console.error("Error saving sale:", err));
  };

  // 🔹 Reset Form
  const handleReset = () => {
    setFormData({
      productId: "",
      quantity: "",
      unitPrice: 0,
      taxRate: 0,
      discount: 0,
      unitOfMeasure: "",
      subtotal: 0,
      taxAmount: 0,
      total: 0,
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
        <CardHeader title="Product Sale" />
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                select
                fullWidth
                label="Select Product"
                name="productId"
                value={formData.productId}
                onChange={handleChange}
              >
                {products.map((p) => (
                  <MenuItem key={p.productId} value={p.productId}>
                    {p.productName} ({p.productCode})
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Quantity"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                type="number"
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Unit Price"
                name="unitPrice"
                value={formData.unitPrice}
                InputProps={{ readOnly: true }}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Tax Rate (%)"
                name="taxRate"
                value={formData.taxRate}
                InputProps={{ readOnly: true }}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Discount"
                name="discount"
                value={formData.discount}
                onChange={handleChange}
                type="number"
              />
            </Grid>

            <Grid item xs={6}>
              <Typography variant="body1">
                Subtotal: ₹{formData.subtotal.toFixed(2)}
              </Typography>
            </Grid>

            <Grid item xs={6}>
              <Typography variant="body1">
                Tax: ₹{formData.taxAmount.toFixed(2)}
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6">
                Total: ₹{formData.total.toFixed(2)}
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

export default ProductSaleForm;
