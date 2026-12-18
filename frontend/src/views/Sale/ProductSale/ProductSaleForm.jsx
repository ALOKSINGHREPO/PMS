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
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

const ProductSaleForm = () => {
  const navigate = useNavigate();
  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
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
    tenantId: user?.tenantId || '',
    branchId: selectedBranch?.id || '',
  });

  // 🔹 Load products from backend
  useEffect(() => {
    const token = localStorage.getItem('token');
    const tenantId = user?.tenantId || 1;
    const branchId = selectedBranch?.id || 1;

    fetch(PMS_BL_URL + `/api/products?tenantId=${tenantId}&branchId=${branchId}&status=ACTIVE`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error fetching products:", err));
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
  const handleSave = async () => {
    // Validate branch selection
    if (!selectedBranch?.id) {
      setError('Please select a branch from the dropdown before recording a sale.');
      return;
    }

    setLoading(true);
    setError(null);

    const token = localStorage.getItem('token');
    try {
      const response = await fetch(PMS_BL_URL + "/api/product-sales", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          tenantId: user?.tenantId,
          branchId: selectedBranch?.id,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = 'Failed to save sale';
        
        // Check for insufficient stock error
        if (errorText.includes('Insufficient stock')) {
          const match = errorText.match(/Insufficient stock for product: (\d+)/);
          if (match) {
            const productId = match[1];
            const product = products.find(p => p.productId == productId);
            const productName = product ? product.productName : `Product ${productId}`;
            errorMessage = `Insufficient stock for ${productName}. Please check available stock before selling.`;
          } else {
            errorMessage = 'Insufficient stock. Please check available stock before selling.';
          }
        } else {
          errorMessage = `Failed to save sale: ${errorText}`;
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      showToast("Sale saved successfully!", 'success');
      handleReset();
    } catch (err) {
      console.error("Error saving sale:", err);
      setError(err.message);
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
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
      tenantId: user?.tenantId || '',
      branchId: selectedBranch?.id || '',
    });
    setError(null);
  };

  // 🔹 Cancel
  const handleCancel = () => {
    navigate('/sale/product/product-sale');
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
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Select Product</InputLabel>
                <Select
                  name="productId"
                  value={formData.productId}
                  onChange={handleChange}
                  label="Select Product"
                >
                  <MenuItem value="">Select Product</MenuItem>
                  {products.map((p) => (
                    <MenuItem key={p.productId} value={p.productId}>
                      {p.productName} ({p.productCode})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Quantity"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                type="number"
                inputProps={{ min: 0, step: 0.01 }}
                required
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
                inputProps={{ min: 0, step: 0.01 }}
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

export default ProductSaleForm;
