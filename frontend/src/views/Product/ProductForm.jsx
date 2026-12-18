import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  TextField,
  Button,
  Grid,
  Box,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Card,
  CardHeader,
  CardContent,
  Alert,
  CircularProgress,
  Typography,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

export default function ProductForm() {
  const { user, selectedBranch } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { id } = useParams();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    productCode: '',
    productName: '',
    category: 'OTHER',
    unitOfMeasure: 'PCS',
    unitPrice: '',
    taxRate: 0,
    reorderLevel: 0,
    status: 'ACTIVE',
    tenantId: user?.tenantId || '',
    branchId: selectedBranch?.id || '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isEdit) {
      fetchProduct();
    }
  }, [id]);

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      tenantId: user?.tenantId || prev.tenantId,
      branchId: selectedBranch?.id || prev.branchId,
    }));
  }, [user, selectedBranch]);

  const fetchProduct = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${PMS_BL_URL}/api/products/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setFormData({
          productCode: data.productCode || '',
          productName: data.productName || '',
          category: data.category || 'GENERAL',
          unitOfMeasure: data.unitOfMeasure || 'PCS',
          unitPrice: data.unitPrice || '',
          taxRate: data.taxRate || 0,
          reorderLevel: data.reorderLevel || 0,
          currentStock: data.currentStock || 0,
          status: data.status || 'ACTIVE',
          tenantId: user?.tenantId || '',
          branchId: selectedBranch?.id || '',
        });
      }
    } catch (err) {
      console.error("Error fetching product:", err);
      showToast('Failed to fetch product', 'error');
    }
  };

 const handleChange = (e) => {
  const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    if (!selectedBranch?.id) {
      setError('Please select a branch from the dropdown before saving.');
      return;
    }

    setLoading(true);
    setError(null);

    const token = localStorage.getItem('token');
    const tenantId = user?.tenantId;
    const branchId = selectedBranch?.id;

    try {
      const url = isEdit 
        ? `${PMS_BL_URL}/api/products/${tenantId}/${branchId}/${id}`
        : `${PMS_BL_URL}/api/products/${tenantId}/${branchId}`;
      
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to save product: ${errorText}`);
      }

      showToast(isEdit ? "Product updated successfully!" : "Product created successfully!", 'success');
      navigate('/product/list');
    } catch (err) {
      console.error("Error saving product:", err);
      setError(err.message);
      showToast("Failed to save product", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      productCode: '',
      productName: '',
      category: 'OTHER',
      unitOfMeasure: 'PCS',
      unitPrice: '',
      taxRate: 0,
      reorderLevel: 0,
      openingStock:0,
      status: 'ACTIVE',
      tenantId: user?.tenantId || '',
      branchId: selectedBranch?.id || '',
    });
    setError(null);
  };

  return (
    <>
      <Breadcrumb>
        <Typography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </Typography>
        <Typography component={Link} to="/product/list" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Products
        </Typography>
        <Typography variant="subtitle2" color="primary" className="link-breadcrumb">
          {isEdit ? 'Edit Product' : 'Add Product'}
        </Typography>
      </Breadcrumb>

      <Card>
        <CardHeader title={isEdit ? "Edit Product" : "Add Product"} />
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
              <TextField
                fullWidth
                label="Product Code"
                name="productCode"
                value={formData.productCode}
                onChange={handleChange}
                required
                disabled={isEdit}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Product Name"
                name="productName"
                value={formData.productName}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Category</InputLabel>
                <Select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  label="Category"
                >
                  <MenuItem value="FUEL">Fuel</MenuItem>
                  <MenuItem value="LUBRICANT">Lubricant</MenuItem>
                  <MenuItem value="OTHER">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Unit of Measure</InputLabel>
                <Select
                  name="unitOfMeasure"
                  value={formData.unitOfMeasure}
                  onChange={handleChange}
                  label="Unit of Measure"
                >
                  <MenuItem value="PCS">Pieces (PCS)</MenuItem>
                  <MenuItem value="LITERS">Liters (L)</MenuItem>
                  <MenuItem value="KG">Kilograms (KG)</MenuItem>
                  <MenuItem value="BOX">Box</MenuItem>
                  <MenuItem value="PACK">Pack</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Unit Price (₹)"
                name="unitPrice"
                value={formData.unitPrice}
                onChange={handleChange}
                type="number"
                inputProps={{ min: 0, step: 0.01 }}
                required
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Tax Rate (%)"
                name="taxRate"
                value={formData.taxRate}
                onChange={handleChange}
                type="number"
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Reorder Level"
                name="reorderLevel"
                value={formData.reorderLevel}
                onChange={handleChange}
                type="number"
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  label="Status"
                >
                  <MenuItem value="ACTIVE">Active</MenuItem>
                  <MenuItem value="INACTIVE">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} display="flex" justifyContent="space-between" sx={{ mt: 2 }}>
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
              <Button variant="text" color="error" onClick={() => navigate('/product/list')} disabled={loading}>
                Cancel
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </>
  );
}
