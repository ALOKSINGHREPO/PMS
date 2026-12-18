
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  Typography,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
} from '@mui/material';

import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import { PMS_BL_URL } from 'Constant';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

export default function CreditCustomerForm() {
  const navigate = useNavigate();

  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    customerName: '',
    customerCode: '',
    phone: '',
    email: '',
    address: '',
    creditLimit: '',
    creditDays: '',
    paymentTerms: '',
    status: 'ACTIVE',
    notes: '',
  });

  const [errors, setErrors] = useState({});

  /*
   * Handle field changes
   */
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    /*
     * Clear field error once user starts correcting it
     */
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  /*
   * Validate form
   */
  const validateForm = () => {
    const newErrors = {};

    if (!formData.customerName.trim()) {
      newErrors.customerName =
        'Customer name is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone =
        'Phone number is required';
    }

    if (
      formData.creditLimit === '' ||
      formData.creditLimit === null
    ) {
      newErrors.creditLimit =
        'Credit limit is required';
    } else if (
      Number(formData.creditLimit) < 0
    ) {
      newErrors.creditLimit =
        'Credit limit cannot be negative';
    }

    if (
      formData.creditDays !== '' &&
      Number(formData.creditDays) < 0
    ) {
      newErrors.creditDays =
        'Credit days cannot be negative';
    }

    if (
      formData.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email
      )
    ) {
      newErrors.email =
        'Enter a valid email address';
    }

    setErrors(newErrors);

    return (
      Object.keys(newErrors).length === 0
    );
  };

  /*
   * Submit form
   */
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      showToast(
        'Please correct the highlighted fields',
        'error'
      );

      return;
    }

    try {
      setLoading(true);

      const token =
        localStorage.getItem('token');

      /*
       * Tenant / Branch
       *
       * Your application already has these
       * available through AuthContext.
       */
      const tenantId =
        user?.tenantId ??
        user?.tenant?.id;

      const branchId =
        selectedBranch?.id ??
        selectedBranch?.branchId;

      const payload = {
        customerName:
          formData.customerName.trim(),

        customerCode:
          formData.customerCode.trim() ||
          null,

        phone:
          formData.phone.trim(),

        email:
          formData.email.trim() ||
          null,

        address:
          formData.address.trim() ||
          null,

        creditLimit:
          Number(formData.creditLimit),

        creditDays:
          formData.creditDays === ''
            ? 0
            : Number(formData.creditDays),

        paymentTerms:
          formData.paymentTerms ||
          null,

        status:
          formData.status,

        notes:
          formData.notes.trim() ||
          null,

        tenantId,
        branchId,
      };

      const response = await fetch(
        `${PMS_BL_URL}/api/credit-customers`,
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json',

            Authorization:
              `Bearer ${token}`,
          },

          body: JSON.stringify(payload),
        }
      );

      if (response.ok) {
        showToast(
          'Credit customer created successfully',
          'success'
        );

        navigate(
          '/financial/credit-customers'
        );
      } else {
        let errorMessage =
          'Failed to create credit customer';

        try {
          const errorData =
            await response.json();

          errorMessage =
            errorData?.message ||
            errorData?.error ||
            errorMessage;
        } catch (e) {
          // Ignore JSON parsing error
        }

        showToast(
          errorMessage,
          'error'
        );
      }
    } catch (err) {
      console.error(
        'Error creating credit customer:',
        err
      );

      showToast(
        'Failed to create credit customer',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  /*
   * Reset form
   */
  const handleReset = () => {
    setFormData({
      customerName: '',
      customerCode: '',
      phone: '',
      email: '',
      address: '',
      creditLimit: '',
      creditDays: '',
      paymentTerms: '',
      status: 'ACTIVE',
      notes: '',
    });

    setErrors({});
  };

  /*
   * Back to customer list
   */
  const handleBack = () => {
    navigate(
      '/financial/credit-customers'
    );
  };

  return (
    <>
      {/* Breadcrumb */}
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
          href="/financial/credit-customers"
          variant="subtitle2"
          color="inherit"
          className="link-breadcrumb"
        >
          Credit Customers
        </Typography>

        <Typography
          variant="subtitle2"
          color="primary"
          className="link-breadcrumb"
        >
          Add Customer
        </Typography>
      </Breadcrumb>

      <Card>
        <CardContent>
          {/* Header */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: {
                xs: 'flex-start',
                sm: 'center',
              },
              flexDirection: {
                xs: 'column',
                sm: 'row',
              },
              gap: 2,
              mb: 3,
            }}
          >
            <Box>
              <Typography variant="h4">
                Add Credit Customer
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Create a new customer credit
                account
              </Typography>
            </Box>

            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={handleBack}
            >
              Back
            </Button>
          </Box>

          <Divider sx={{ mb: 3 }} />

          <form onSubmit={handleSubmit}>
            {/* Customer Information */}
            <Typography
              variant="h6"
              fontWeight={600}
              sx={{ mb: 2 }}
            >
              Customer Information
            </Typography>

            <Grid
              container
              spacing={3}
            >
              {/* Customer Name */}
              <Grid
                item
                xs={12}
                md={6}
              >
                <TextField
                  fullWidth
                  required
                  label="Customer Name"
                  name="customerName"
                  value={
                    formData.customerName
                  }
                  onChange={handleChange}
                  error={
                    !!errors.customerName
                  }
                  helperText={
                    errors.customerName
                  }
                />
              </Grid>

              {/* Customer Code */}
              <Grid
                item
                xs={12}
                md={6}
              >
                <TextField
                  fullWidth
                  label="Customer Code"
                  name="customerCode"
                  value={
                    formData.customerCode
                  }
                  onChange={handleChange}
                  helperText="Optional unique customer code"
                />
              </Grid>

              {/* Phone */}
              <Grid
                item
                xs={12}
                md={6}
              >
                <TextField
                  fullWidth
                  required
                  label="Phone Number"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  error={!!errors.phone}
                  helperText={
                    errors.phone
                  }
                />
              </Grid>

              {/* Email */}
              <Grid
                item
                xs={12}
                md={6}
              >
                <TextField
                  fullWidth
                  type="email"
                  label="Email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  error={!!errors.email}
                  helperText={
                    errors.email
                  }
                />
              </Grid>

              {/* Address */}
              <Grid
                item
                xs={12}
              >
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  label="Address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                />
              </Grid>
            </Grid>

            {/* Credit Information */}
            <Typography
              variant="h6"
              fontWeight={600}
              sx={{
                mt: 4,
                mb: 2,
              }}
            >
              Credit Information
            </Typography>

            <Grid
              container
              spacing={3}
            >
              {/* Credit Limit */}
              <Grid
                item
                xs={12}
                md={4}
              >
                <TextField
                  fullWidth
                  required
                  type="number"
                  label="Credit Limit (₹)"
                  name="creditLimit"
                  value={
                    formData.creditLimit
                  }
                  onChange={handleChange}
                  error={
                    !!errors.creditLimit
                  }
                  helperText={
                    errors.creditLimit
                  }
                  inputProps={{
                    min: 0,
                    step: '0.01',
                  }}
                />
              </Grid>

              {/* Credit Days */}
              <Grid
                item
                xs={12}
                md={4}
              >
                <TextField
                  fullWidth
                  type="number"
                  label="Credit Days"
                  name="creditDays"
                  value={
                    formData.creditDays
                  }
                  onChange={handleChange}
                  error={
                    !!errors.creditDays
                  }
                  helperText={
                    errors.creditDays ||
                    'Number of days allowed for payment'
                  }
                  inputProps={{
                    min: 0,
                    step: 1,
                  }}
                />
              </Grid>

              {/* Payment Terms */}
              <Grid
                item
                xs={12}
                md={4}
              >
                <FormControl fullWidth>
                  <InputLabel>
                    Payment Terms
                  </InputLabel>

                  <Select
                    name="paymentTerms"
                    value={
                      formData.paymentTerms
                    }
                    label="Payment Terms"
                    onChange={handleChange}
                  >
                    <MenuItem value="">
                      None
                    </MenuItem>

                    <MenuItem value="CASH">
                      Cash
                    </MenuItem>

                    <MenuItem value="CREDIT">
                      Credit
                    </MenuItem>

                    <MenuItem value="CREDIT_7_DAYS">
                      Credit - 7 Days
                    </MenuItem>

                    <MenuItem value="CREDIT_15_DAYS">
                      Credit - 15 Days
                    </MenuItem>

                    <MenuItem value="CREDIT_30_DAYS">
                      Credit - 30 Days
                    </MenuItem>

                    <MenuItem value="CREDIT_45_DAYS">
                      Credit - 45 Days
                    </MenuItem>
                  </Select>

                  <FormHelperText>
                    Select applicable payment
                    terms
                  </FormHelperText>
                </FormControl>
              </Grid>
            </Grid>

            {/* Account Status */}
            <Typography
              variant="h6"
              fontWeight={600}
              sx={{
                mt: 4,
                mb: 2,
              }}
            >
              Account Settings
            </Typography>

            <Grid
              container
              spacing={3}
            >
              <Grid
                item
                xs={12}
                md={4}
              >
                <FormControl fullWidth>
                  <InputLabel>
                    Status
                  </InputLabel>

                  <Select
                    name="status"
                    value={
                      formData.status
                    }
                    label="Status"
                    onChange={handleChange}
                  >
                    <MenuItem value="ACTIVE">
                      Active
                    </MenuItem>

                    <MenuItem value="INACTIVE">
                      Inactive
                    </MenuItem>

                    <MenuItem value="BLOCKED">
                      Blocked
                    </MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid
                item
                xs={12}
              >
                <TextField
                  fullWidth
                  multiline
                  minRows={3}
                  label="Notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Additional notes about this customer..."
                />
              </Grid>
            </Grid>

            {/* Form Actions */}
            <Divider
              sx={{ mt: 4, mb: 3 }}
            />

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 2,
              }}
            >
              <Button
                variant="outlined"
                onClick={handleReset}
                disabled={loading}
              >
                Reset
              </Button>

              <Button
                variant="contained"
                type="submit"
                startIcon={<SaveIcon />}
                disabled={loading}
              >
                {loading
                  ? 'Saving...'
                  : 'Save Customer'}
              </Button>
            </Box>
          </form>
        </CardContent>
      </Card>
    </>
  );
}

