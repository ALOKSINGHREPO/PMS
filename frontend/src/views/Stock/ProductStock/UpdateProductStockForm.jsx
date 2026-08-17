import React, { useState, useEffect } from "react";
import {
  Container,
  Card,
  CardHeader,
  CardContent,
  Grid,
  TextField,
  MenuItem,
  Button,
  Typography,
} from "@mui/material";
import axios from "axios";

export default function StockLedgerUpdateForm({ ledgerId, onUpdated }) {
  const [form, setForm] = useState({
    tenantId: "",
    branchId: "",
    productId: "",
    transactionType: "",
    quantity: "",
    unitPrice: "",
    referenceNo: "",
    remarks: "",
  });

  const [message, setMessage] = useState("");

  // Fetch existing ledger entry when ledgerId changes
  useEffect(() => {
    if (ledgerId) {
      axios
        .get(`/api/stock-ledger/${ledgerId}`)
        .then((res) => setForm(res.data))
        .catch((err) => console.error("Error fetching ledger", err));
    }
  }, [ledgerId]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      await axios.put(`/api/stock-ledger/${ledgerId}`, form);
      setMessage("Ledger entry updated successfully ✅");
      if (onUpdated) onUpdated(); // refresh parent list
    } catch (error) {
      console.error("Error updating ledger entry", error);
      setMessage("Failed to update entry ❌");
    }
  };

  if (!ledgerId) {
    return (
      <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
        Select a ledger entry to update
      </Typography>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 3 }}>
      <Card>
        <CardHeader title="Update Stock Ledger Entry" />
        <CardContent>
          {message && (
            <Typography
              variant="body1"
              color={message.includes("✅") ? "green" : "red"}
              sx={{ mb: 2 }}
            >
              {message}
            </Typography>
          )}
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Tenant ID"
                  name="tenantId"
                  value={form.tenantId}
                  onChange={handleChange}
                  fullWidth
                  required
                  disabled // usually fixed, not editable
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Branch ID"
                  name="branchId"
                  value={form.branchId}
                  onChange={handleChange}
                  fullWidth
                  required
                  disabled // usually fixed, not editable
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Product ID"
                  name="productId"
                  value={form.productId}
                  onChange={handleChange}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  label="Transaction Type"
                  name="transactionType"
                  value={form.transactionType}
                  onChange={handleChange}
                  fullWidth
                  required
                >
                  <MenuItem value="PURCHASE">Purchase</MenuItem>
                  <MenuItem value="SALE">Sale</MenuItem>
                  <MenuItem value="ADJUSTMENT">Adjustment</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Quantity"
                  name="quantity"
                  type="number"
                  value={form.quantity}
                  onChange={handleChange}
                  fullWidth
                  required
                  inputProps={{ step: "0.001" }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Unit Price"
                  name="unitPrice"
                  type="number"
                  value={form.unitPrice}
                  onChange={handleChange}
                  fullWidth
                  inputProps={{ step: "0.01" }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Reference No"
                  name="referenceNo"
                  value={form.referenceNo}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Remarks"
                  name="remarks"
                  value={form.remarks}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12}>
                <Button type="submit" variant="contained" color="primary" fullWidth>
                  Update Entry
                </Button>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>
    </Container>
  );
}
