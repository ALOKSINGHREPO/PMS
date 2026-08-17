import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Grid,
  MenuItem,
  Select,
  TextField,
  Avatar,
  IconButton,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { PMS_BL_URL } from 'Constant';


export default function StockLedgerForm() {
  const [ledger, setLedger] = useState([]);
  const [products, setProducts] = useState([]); // store product list

  const [form, setForm] = useState({
    tenant_id: "",
    branch_id: "",
    product_id: "",
    product_name: "",
    transaction_type: "PURCHASE",
    in_quantity: 0,
    out_quantity: 0,
    balance: 0,
    unit_price: 0,
    reference_no: "",
    remarks: "",
  });

  const [editingId, setEditingId] = useState(null);

  // Fetch Ledger Data
  const fetchLedger = async () => {
    const res = await axios.get("/api/ledger");
    setLedger(res.data);
  };

  // Fetch Product List
  const fetchProducts = async () => {
    const res = await axios.get(PMS_BL_URL+"/api/products/1/1/{status}?status=ACTIVE"); // API to fetch products
    setProducts(res.data);
  };

  useEffect(() => {
    fetchLedger();
    fetchProducts();
  }, []);

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // Handle Product Change
  const handleProductChange = (e) => {
    const selectedProductId = e.target.value;
    const selectedProduct = products.find(
      (p) => p.product_id === selectedProductId
    );

    setForm({
      ...form,
      product_id: selectedProductId,
      product_name: selectedProduct ? selectedProduct.product_name : "",
    });
  };

  // Save Ledger
  const handleSave = async () => {
    if (editingId) {
      await axios.put(`/api/ledger/${editingId}`, form);
    } else {
      await axios.post("/api/ledger", form);
    }
    resetForm();
    fetchLedger();
  };

  // Reset form
  const resetForm = () => {
    setForm({
      tenant_id: "",
      branch_id: "",
      product_id: "",
      product_name: "",
      transaction_type: "PURCHASE",
      in_quantity: 0,
      out_quantity: 0,
      balance: 0,
      unit_price: 0,
      reference_no: "",
      remarks: "",
    });
    setEditingId(null);
  };

  return (
    <Box sx={{ p: 4 }}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={12}>
          <Card>
            <CardHeader
              avatar={
                <Avatar sx={{ bgcolor: "primary.main" }} aria-label="product">
                  P
                </Avatar>
              }
              action={
                <IconButton aria-label="settings">
                  <MoreVertIcon />
                </IconButton>
              }
              title="Add Product Ledger"
              subheader="Transaction Type: Updating Product Ledger "
              titleTypographyProps={{
                variant: "h4",
                sx: { color: "text.primary" },
              }}
              subheaderTypographyProps={{
                variant: "body2",
                sx: { color: "text.secondary" },
              }}
            />
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={4}>
                  <TextField
                    label="Tenant ID"
                    name="tenant_id"
                    value={form.tenant_id}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={4}>
                  <TextField
                    label="Branch ID"
                    name="branch_id"
                    value={form.branch_id}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>
                {/* Product ID Dropdown */}
                <Grid item xs={4}>
                  <Select
                    fullWidth
                    displayEmpty
                    value={form.product_id}
                    name="product_id"
                    onChange={handleProductChange}
                  >
                    <MenuItem value="">Select Product</MenuItem>
                    {products.map((p) => (
                      <MenuItem key={p.productCode} value={p.productCode}>
                        {p.productCode} 
                      </MenuItem>
                    ))}
                  </Select>
                </Grid>

                {/* Auto-filled Product Name */}
                <Grid item xs={4}>
                  <TextField
                    label="Product Name"
                    name="product_name"
                    value={form.product_name}
                    fullWidth
                    InputProps={{ readOnly: true }}
                  />
                </Grid>

                <Grid item xs={4}>
                  <Select
                    fullWidth
                    value={form.transaction_type}
                    onChange={(e) =>
                      setForm({ ...form, transaction_type: e.target.value })
                    }
                  >
                    <MenuItem value="PURCHASE">Purchase</MenuItem>
                    <MenuItem value="SALE">Sale</MenuItem>
                    <MenuItem value="ADJUSTMENT">Adjustment</MenuItem>
                  </Select>
                </Grid>
                <Grid item xs={4}>
                  <TextField
                    label="In Quantity"
                    type="number"
                    name="in_quantity"
                    value={form.in_quantity}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={4}>
                  <TextField
                    label="Out Quantity"
                    type="number"
                    name="out_quantity"
                    value={form.out_quantity}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={4}>
                  <TextField
                    label="Balance"
                    type="number"
                    name="balance"
                    value={form.balance}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={4}>
                  <TextField
                    label="Unit Price"
                    type="number"
                    name="unit_price"
                    value={form.unit_price}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={4}>
                  <TextField
                    label="Reference No"
                    name="reference_no"
                    value={form.reference_no}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Remarks"
                    name="remarks"
                    value={form.remarks}
                    onChange={handleChange}
                    fullWidth
                  />
                </Grid>
                {/* Buttons */}
                <Grid
                  item
                  xs={12}
                  display="flex"
                  justifyContent="flex-end"
                  gap={2}
                >
                  <Button
                    variant="contained"
                    color="success"
                    type="submit"
                    onClick={handleSave}
                  >
                    Save
                  </Button>
                  <Button variant="outlined" color="warning" onClick={resetForm}>
                    Reset
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
