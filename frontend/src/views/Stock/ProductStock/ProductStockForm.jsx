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
  Alert,
  CircularProgress,
  Typography,
  FormControl,
  InputLabel,
} from "@mui/material";

import MoreVertIcon from "@mui/icons-material/MoreVert";

import { PMS_BL_URL } from "Constant";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useToast } from "../../../contexts/ToastContext.jsx";
import Breadcrumb from "component/Breadcrumb";
import { useNavigate } from "react-router-dom";

export default function StockLedgerForm() {

  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [productError, setProductError] = useState(false);

  const [form, setForm] = useState({
    tenantId: "",
    branchId: "",

    productId: "",
    productName: "",

    transactionType: "PURCHASE",

    // Only UI quantity
    quantity: "",

    // Used only for ADJUSTMENT
    adjustmentType: "INCREASE",

    // Backend fields
    inQuantity: 0,
    outQuantity: 0,

    // Display only
    balance: 0,

    unitPrice: 0,
    referenceNo: "",
    remarks: "",
  });

  const [editingId, setEditingId] = useState(null);

  // =========================================================
  // Initialize tenant / branch
  // =========================================================

  useEffect(() => {

    setForm(prev => ({
      ...prev,
      tenantId: user?.tenantId || "",
      branchId: selectedBranch?.id || "",
    }));

  }, [user, selectedBranch]);


  // =========================================================
  // Fetch Products
  // =========================================================

  useEffect(() => {

    if (user?.tenantId && selectedBranch?.id) {
      fetchProducts();
    }

  }, [user, selectedBranch]);


  const fetchProducts = async () => {

    const token = localStorage.getItem("token");

    const tenantId = user?.tenantId;
    const branchId = selectedBranch?.id;

    try {

      const res = await axios.get(
        `${PMS_BL_URL}/api/products?tenantId=${tenantId}&branchId=${branchId}&status=ACTIVE`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProducts(res.data);

    } catch (err) {

      console.error("Error fetching products:", err);

      showToast(
        "Failed to fetch products",
        "error"
      );
    }
  };


  // =========================================================
  // Generic Change
  // =========================================================

  const handleChange = (e) => {

    const { name, value } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value,
    }));

  };


  // =========================================================
  // Product Change
  // =========================================================

  const handleProductChange = (e) => {

    const selectedProductId = e.target.value;

    const selectedProduct = products.find(
      p => p.productId == selectedProductId
    );

    setForm(prev => ({
      ...prev,

      productId: selectedProductId,

      productName:
        selectedProduct
          ? selectedProduct.productName
          : "",

      unitPrice:
        selectedProduct
          ? selectedProduct.unitPrice
          : 0,

      balance:
        selectedProduct
          ? selectedProduct.currentStock
          : 0,

      quantity: "",
      inQuantity: 0,
      outQuantity: 0,
    }));

    setProductError(false);
    setError(null);
  };


  // =========================================================
  // Transaction Type Change
  // =========================================================

  const handleTransactionTypeChange = (e) => {

    const transactionType = e.target.value;

    setForm(prev => ({
      ...prev,

      transactionType,

      quantity: "",

      inQuantity: 0,

      outQuantity: 0,

      adjustmentType: "INCREASE",
    }));

  };


  // =========================================================
  // Build Backend Payload
  // =========================================================

  const buildPayload = () => {

    const quantity = Number(form.quantity || 0);

    let inQuantity = 0;
    let outQuantity = 0;

    if (form.transactionType === "PURCHASE") {

      inQuantity = quantity;
      outQuantity = 0;

    } else if (form.transactionType === "SALE") {

      inQuantity = 0;
      outQuantity = quantity;

    } else if (form.transactionType === "ADJUSTMENT") {

      if (form.adjustmentType === "INCREASE") {

        inQuantity = quantity;
        outQuantity = 0;

      } else {

        inQuantity = 0;
        outQuantity = quantity;

      }
    }

    return {

      tenantId: form.tenantId,

      branchId: form.branchId,

      productId: form.productId,

      productName: form.productName,

      transactionType: form.transactionType,

      inQuantity,

      outQuantity,

      // Don't trust frontend balance.
      // Backend calculates it.
      unitPrice: form.unitPrice,

      referenceNo: form.referenceNo,

      remarks: form.remarks,
    };
  };


  // =========================================================
  // Save
  // =========================================================

  const handleSave = async () => {

    // Branch validation
    if (!selectedBranch?.id) {

      setError(
        "Please select a branch before saving."
      );

      return;
    }


    // Product validation
    if (!form.productId) {

      setProductError(true);

      setError(
        "Please select a product before saving."
      );

      showToast(
        "Please select a product",
        "error"
      );

      return;
    }


    // Quantity validation
    const quantity = Number(form.quantity);

    if (!quantity || quantity <= 0) {

      setError(
        "Please enter a quantity greater than 0."
      );

      showToast(
        "Please enter a valid quantity",
        "error"
      );

      return;
    }


    setLoading(true);
    setError(null);

    const token = localStorage.getItem("token");

    try {

      const payload = buildPayload();

      console.log(
        "Stock payload:",
        payload
      );


      if (editingId) {

        await axios.put(

          `${PMS_BL_URL}/api/stock-management/${form.tenantId}/${form.branchId}/${editingId}`,

          payload,

          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }

        );

        showToast(
          "Ledger updated successfully",
          "success"
        );

      } else {

        await axios.post(

          `${PMS_BL_URL}/api/stock-management/${form.tenantId}/${form.branchId}`,

          payload,

          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }

        );

        showToast(
          "Ledger entry created successfully",
          "success"
        );
      }


      resetForm();

      navigate(
        "/stock/product-stock"
      );


    } catch (err) {

      console.error(
        "Error saving ledger:",
        err
      );

      const message =
        err?.response?.data?.message ||
        "Failed to save ledger entry";

      setError(message);

      showToast(
        message,
        "error"
      );

    } finally {

      setLoading(false);
    }
  };


  // =========================================================
  // Reset
  // =========================================================

  const resetForm = () => {

    setForm({

      tenantId:
        user?.tenantId || "",

      branchId:
        selectedBranch?.id || "",

      productId: "",

      productName: "",

      transactionType:
        "PURCHASE",

      quantity: "",

      adjustmentType:
        "INCREASE",

      inQuantity: 0,

      outQuantity: 0,

      balance: 0,

      unitPrice: 0,

      referenceNo: "",

      remarks: "",
    });

    setEditingId(null);

    setError(null);

    setProductError(false);
  };


  // =========================================================
  // UI
  // =========================================================

  return (
    <>
      <Breadcrumb>

        <Typography
          component="a"
          href="/"
          variant="subtitle2"
          color="inherit"
          className="link-breadcrumb"
        >
          Home
        </Typography>

        <Typography
          component="a"
          href="/stock/product-stock"
          variant="subtitle2"
          color="inherit"
          className="link-breadcrumb"
        >
          Stock Management
        </Typography>

        <Typography
          variant="subtitle2"
          color="primary"
          className="link-breadcrumb"
        >
          Product Stock Ledger
        </Typography>

      </Breadcrumb>


      <Box sx={{ p: 4 }}>

        <Grid container spacing={4}>

          <Grid item xs={12}>

            <Card>

              <CardHeader

                avatar={
                  <Avatar
                    sx={{
                      bgcolor:
                        "primary.main"
                    }}
                  >
                    P
                  </Avatar>
                }

                action={
                  <IconButton>
                    <MoreVertIcon />
                  </IconButton>
                }

                title="Add Product Ledger"

                subheader="Transaction Type: Updating Product Ledger"

                titleTypographyProps={{
                  variant: "h4",
                }}

              />


              <CardContent>

                {error && (
                  <Alert
                    severity="error"
                    sx={{ mb: 2 }}
                  >
                    {error}
                  </Alert>
                )}


                {/* Branch */}

                <Box
                  sx={{
                    mb: 3,
                    p: 2,
                    bgcolor:
                      "background.default",
                    borderRadius: 1,
                    border: "1px solid",
                    borderColor:
                      "divider",
                  }}
                >

                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                  >
                    Selected Branch
                  </Typography>

                  <Typography
                    variant="h6"
                    color={
                      selectedBranch
                        ? "primary"
                        : "error"
                    }
                  >
                    {selectedBranch
                      ? selectedBranch.branchName
                      : "No branch selected"}
                  </Typography>

                </Box>


                <Grid container spacing={2}>


                  {/* Product */}

                  <Grid
                    item
                    xs={12}
                    sm={4}
                  >

                    <FormControl
                      fullWidth
                      error={productError}
                    >

                      <InputLabel>
                        Select Product
                      </InputLabel>

                      <Select

                        value={
                          form.productId
                        }

                        onChange={
                          handleProductChange
                        }

                        label="Select Product"
                      >

                        <MenuItem value="">
                          Select Product
                        </MenuItem>

                        {products.map(
                          p => (

                            <MenuItem
                              key={
                                p.productId
                              }
                              value={
                                p.productId
                              }
                            >
                              {p.productName}
                            </MenuItem>

                          )
                        )}

                      </Select>


                      {productError && (

                        <Typography
                          variant="caption"
                          color="error"
                          sx={{
                            mt: 0.5,
                            ml: 1.5,
                          }}
                        >
                          Please select a product
                        </Typography>

                      )}

                    </FormControl>

                  </Grid>


                  {/* Product Name */}

                  <Grid
                    item
                    xs={12}
                    sm={6}
                  >

                    <TextField
                      label="Product Name"
                      value={
                        form.productName
                      }
                      fullWidth
                      sx={{
                        backgroundColor: "#f5f5f5",
                      }}
                      InputProps={{
                        readOnly: true,
                      }}
                    />

                  </Grid>


                  {/* Transaction Type */}

                  <Grid
                    item
                    xs={12}
                    sm={3}
                  >

                    <FormControl fullWidth>

                      <InputLabel>
                        Transaction Type
                      </InputLabel>

                      <Select

                        value={
                          form.transactionType
                        }

                        onChange={
                          handleTransactionTypeChange
                        }

                        label="Transaction Type"
                      >

                        <MenuItem value="PURCHASE">
                          Purchase
                        </MenuItem>

                        <MenuItem value="SALE">
                          Sale
                        </MenuItem>

                        <MenuItem value="ADJUSTMENT">
                          Adjustment
                        </MenuItem>

                      </Select>

                    </FormControl>

                  </Grid>


                  {/* Adjustment Type */}

                  {form.transactionType ===
                    "ADJUSTMENT" && (

                    <Grid
                      item
                      xs={12}
                      sm={3}
                    >

                      <FormControl fullWidth>

                        <InputLabel>
                          Adjustment
                        </InputLabel>

                        <Select

                          value={
                            form.adjustmentType
                          }

                          onChange={
                            handleChange
                          }

                          name="adjustmentType"

                          label="Adjustment"
                        >

                          <MenuItem value="INCREASE">
                            Increase Stock
                          </MenuItem>

                          <MenuItem value="DECREASE">
                            Decrease Stock
                          </MenuItem>

                        </Select>

                      </FormControl>

                    </Grid>

                  )}


                  {/* Quantity */}

                  <Grid
                    item
                    xs={12}
                    sm={4}
                  >

                    <TextField

                      label="Quantity"

                      type="number"

                      name="quantity"

                      value={
                        form.quantity
                      }

                      onChange={
                        handleChange
                      }

                      fullWidth

                      inputProps={{
                        min: 0,
                        step: "0.001",
                      }}

                    />

                  </Grid>


                  {/* Current Balance */}

                  <Grid
                    item
                    xs={12}
                    sm={4}
                  >

                    <TextField

                      label="Current Stock"

                      type="number"

                      value={
                        form.balance
                      }

                      fullWidth

                      sx={{
                        backgroundColor: "#f5f5f5",
                      }}

                      InputProps={{
                        readOnly: true,
                      }}

                    />

                  </Grid>


                  {/* Unit Price */}

                  <Grid
                    item
                    xs={12}
                    sm={4}
                  >

                    <TextField

                      label="Unit Price"

                      type="number"

                      name="unitPrice"

                      value={
                        form.unitPrice
                      }

                      onChange={
                        handleChange
                      }

                      fullWidth

                    />

                  </Grid>


                  {/* Reference */}

                  <Grid
                    item
                    xs={12}
                    sm={4}
                  >

                    <TextField

                      label="Reference No"

                      name="referenceNo"

                      value={
                        form.referenceNo
                      }

                      onChange={
                        handleChange
                      }

                      fullWidth

                    />

                  </Grid>


                  {/* Remarks */}

                  <Grid
                    item
                    xs={12}
                  >

                    <TextField

                      label="Remarks"

                      name="remarks"

                      value={
                        form.remarks
                      }

                      onChange={
                        handleChange
                      }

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

                      onClick={
                        handleSave
                      }

                      disabled={
                        loading
                      }
                    >

                      {loading
                        ? (
                          <CircularProgress
                            size={24}
                          />
                        )
                        : "Save"}

                    </Button>


                    <Button

                      variant="outlined"

                      color="warning"

                      onClick={
                        resetForm
                      }

                      disabled={
                        loading
                      }
                    >
                      Reset
                    </Button>

                  </Grid>

                </Grid>

              </CardContent>

            </Card>

          </Grid>

        </Grid>

      </Box>
    </>
  );
}