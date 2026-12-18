import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import {
  TextField,
  Button,
  Grid,
  Box,
  Card,
  CardHeader,
  CardContent,
  Alert,
  CircularProgress,
  Typography,
  FormControlLabel,
  Switch,
} from '@mui/material';

import { PMS_BL_URL } from 'Constant';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

export default function NozzleForm() {
  const { user, selectedBranch } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { id } = useParams();

  const isEdit = Boolean(id);

  // ==========================================================
  // FORM STATE
  // ==========================================================

  const [formData, setFormData] = useState({
    nozzleNumber: '',
    nozzleName: '',
    status: 'ACTIVE',
    isActive: true,
    tenantId: user?.tenantId || '',
  });

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEdit);
  const [error, setError] = useState(null);

  // ==========================================================
  // LOAD NOZZLE FOR EDIT
  // ==========================================================

  useEffect(() => {
    if (isEdit) {
      fetchNozzle();
    } else {
      setFetchLoading(false);
    }
  }, [id]);

  const fetchNozzle = async () => {
    setFetchLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        `${PMS_BL_URL}/api/nozzle/${id}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();

        throw new Error(
          errorText || 'Failed to fetch nozzle'
        );
      }

      const data = await response.json();

      setFormData({
        nozzleNumber: data.nozzleNumber || '',
        nozzleName: data.nozzleName || '',
        status: data.status || 'ACTIVE',
        isActive:
          data.status === 'ACTIVE',
        tenantId:
          data.tenantId ||
          user?.tenantId ||
          '',
      });
    } catch (err) {
      console.error(
        'Error fetching nozzle:',
        err
      );

      setError(
        err.message ||
          'Failed to load nozzle details'
      );
    } finally {
      setFetchLoading(false);
    }
  };

  // ==========================================================
  // HANDLE FIELD CHANGE
  // ==========================================================

  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        type === 'checkbox'
          ? checked
          : value,
    }));

    // Clear error when user starts editing
    if (error) {
      setError(null);
    }
  };

  // ==========================================================
  // HANDLE ACTIVE SWITCH
  // ==========================================================

  const handleActiveChange = (event) => {
    const isActive = event.target.checked;

    setFormData((previous) => ({
      ...previous,
      isActive,
      status: isActive
        ? 'ACTIVE'
        : 'INACTIVE',
    }));

    if (error) {
      setError(null);
    }
  };

  // ==========================================================
  // VALIDATION
  // ==========================================================

  const validateForm = () => {
    if (!selectedBranch?.id) {
      return 'Please select a branch before creating a nozzle.';
    }

    if (!formData.nozzleNumber?.trim()) {
      return 'Nozzle Number is required.';
    }

    if (
      formData.nozzleNumber.trim().length > 50
    ) {
      return 'Nozzle Number cannot exceed 50 characters.';
    }

    if (
      formData.nozzleName &&
      formData.nozzleName.trim().length > 100
    ) {
      return 'Nozzle Name cannot exceed 100 characters.';
    }

    return null;
  };

  // ==========================================================
  // CREATE / UPDATE
  // ==========================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError(null);

    const validationError =
      validateForm();

    if (validationError) {
      setError(validationError);
      showToast(
        validationError,
        'error'
      );
      return;
    }

    setLoading(true);

    try {
      const token =
        localStorage.getItem('token');

      const tenantId =
        user?.tenantId;

      const branchId =
        selectedBranch?.id;

      if (!tenantId) {
        throw new Error(
          'Tenant information is missing.'
        );
      }

      if (!branchId) {
        throw new Error(
          'Branch information is missing.'
        );
      }

      // ======================================================
      // URL
      //
      // CREATE:
      // POST /api/nozzle/{tenantId}/{branchId}
      //
      // UPDATE:
      // PUT /api/nozzle/{tenantId}/{branchId}/{id}
      // ======================================================

      const url = isEdit
        ? `${PMS_BL_URL}/api/nozzle/${tenantId}/${branchId}/${id}`
        : `${PMS_BL_URL}/api/nozzle/${tenantId}/${branchId}`;

      const method = isEdit
        ? 'PUT'
        : 'POST';

      // ======================================================
      // PAYLOAD
      //
      // No dispenser
      // No tank
      // No fuel type
      // No flow rate
      // No calibration date
      // No service date
      // ======================================================

      const payload = {
        nozzleNumber:
          formData.nozzleNumber.trim(),

        nozzleName:
          formData.nozzleName?.trim() || '',

        status:
          formData.isActive
            ? 'ACTIVE'
            : 'INACTIVE',
      };

      console.log(
        'Saving nozzle:',
        {
          method,
          url,
          payload,
        }
      );

      const response = await fetch(
        url,
        {
          method,
          headers: {
            Authorization:
              `Bearer ${token}`,
            'Content-Type':
              'application/json',
          },
          body:
            JSON.stringify(payload),
        }
      );

      // ======================================================
      // HANDLE API ERROR
      // ======================================================

      if (!response.ok) {
        let errorMessage =
          'Failed to save nozzle.';

        try {
          const errorText =
            await response.text();

          if (errorText) {
            errorMessage =
              errorText;
          }
        } catch (parseError) {
          console.error(
            'Error reading API error:',
            parseError
          );
        }

        throw new Error(
          errorMessage
        );
      }

      // ======================================================
      // SUCCESS
      // ======================================================

      showToast(
        isEdit
          ? 'Nozzle updated successfully!'
          : 'Nozzle created successfully!',
        'success'
      );

      // IMPORTANT:
      // Menu route is /fuel/nozzles
      navigate('/fuel/nozzles');

    } catch (err) {
      console.error(
        'Error saving nozzle:',
        err
      );

      const errorMessage =
        err.message ||
        'Failed to save nozzle.';

      setError(errorMessage);

      showToast(
        errorMessage,
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================================
  // RESET FORM
  // ==========================================================

  const handleReset = () => {
    setFormData({
      nozzleNumber: '',
      nozzleName: '',
      status: 'ACTIVE',
      isActive: true,
      tenantId:
        user?.tenantId || '',
    });

    setError(null);
  };

  // ==========================================================
  // CANCEL
  // ==========================================================

  const handleCancel = () => {
    if (loading) {
      return;
    }

    navigate('/fuel/nozzles');
  };

  // ==========================================================
  // LOADING SCREEN
  // ==========================================================

  if (fetchLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        <CircularProgress />
      </Box>
    );
  }

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <>
      {/* ======================================================
          BREADCRUMB
      ====================================================== */}

      <Breadcrumb>

        <Typography
          component={Link}
          to="/"
          variant="subtitle2"
          color="inherit"
          className="link-breadcrumb"
        >
          Home
        </Typography>

        <Typography
          component={Link}
          to="/fuel/nozzles"
          variant="subtitle2"
          color="inherit"
          className="link-breadcrumb"
        >
          Nozzles
        </Typography>

        <Typography
          variant="subtitle2"
          color="primary"
          className="link-breadcrumb"
        >
          {isEdit
            ? 'Edit Nozzle'
            : 'Add Nozzle'}
        </Typography>

      </Breadcrumb>

      {/* ======================================================
          CARD
      ====================================================== */}

      <Card>

        <CardHeader
          title={
            isEdit
              ? 'Edit Nozzle'
              : 'Add New Nozzle'
          }
        />

        <CardContent>

          {/* ==================================================
              ERROR
          ================================================== */}

          {error && (
            <Alert
              severity="error"
              sx={{ mb: 3 }}
            >
              {error}
            </Alert>
          )}

          <form
            onSubmit={handleSubmit}
          >

            {/* =================================================
                SELECTED BRANCH
            ================================================= */}

            <Box
              sx={{
                mb: 3,
                p: 2,
                bgcolor:
                  'background.default',
                borderRadius: 1,
                border: '1px solid',
                borderColor:
                  'divider',
              }}
            >

              <Typography
                variant="subtitle2"
                color="text.secondary"
                gutterBottom
              >
                Selected Branch
              </Typography>

              <Typography
                variant="h6"
                color={
                  selectedBranch
                    ? 'primary'
                    : 'error'
                }
              >
                {selectedBranch
                  ? selectedBranch.branchName
                  : 'No branch selected - Please select a branch from the dropdown above'}
              </Typography>

            </Box>

            {/* =================================================
                FORM FIELDS
            ================================================= */}

            <Grid
              container
              spacing={3}
            >

              {/* ==============================================
                  NOZZLE NUMBER
              ============================================== */}

              <Grid
                item
                xs={12}
                sm={6}
              >
                <TextField
                  fullWidth
                  required
                  label="Nozzle Number"
                  name="nozzleNumber"
                  value={
                    formData.nozzleNumber
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="e.g. N-001"
                  inputProps={{
                    maxLength: 50,
                  }}
                  disabled={loading}
                />
              </Grid>

              {/* ==============================================
                  NOZZLE NAME
              ============================================== */}

              <Grid
                item
                xs={12}
                sm={6}
              >
                <TextField
                  fullWidth
                  label="Nozzle Name"
                  name="nozzleName"
                  value={
                    formData.nozzleName
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="e.g. Nozzle 1"
                  inputProps={{
                    maxLength: 100,
                  }}
                  disabled={loading}
                />
              </Grid>

              {/* ==============================================
                  ACTIVE
              ============================================== */}

              <Grid
                item
                xs={12}
                sm={6}
              >
                <FormControlLabel
                  control={
                    <Switch
                      checked={
                        formData.isActive
                      }
                      onChange={
                        handleActiveChange
                      }
                      name="isActive"
                      disabled={
                        loading
                      }
                    />
                  }
                  label="Active"
                />
              </Grid>

              {/* ==============================================
                  BUTTONS
              ============================================== */}

              <Grid
                item
                xs={12}
              >
                <Box
                  sx={{
                    display: 'flex',
                    gap: 2,
                    mt: 2,
                  }}
                >

                  {/* CREATE / UPDATE */}

                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    disabled={loading}
                  >
                    {loading ? (
                      <CircularProgress
                        size={24}
                        color="inherit"
                      />
                    ) : isEdit ? (
                      'Update'
                    ) : (
                      'Create'
                    )}
                  </Button>

                  {/* RESET */}

                  <Button
                    type="button"
                    variant="outlined"
                    onClick={
                      handleReset
                    }
                    disabled={loading}
                  >
                    Reset
                  </Button>

                  {/* CANCEL */}

                  <Button
                    type="button"
                    variant="outlined"
                    onClick={
                      handleCancel
                    }
                    disabled={loading}
                  >
                    Cancel
                  </Button>

                </Box>
              </Grid>

            </Grid>

          </form>

        </CardContent>

      </Card>
    </>
  );
}