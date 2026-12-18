import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';

import { PMS_BL_URL } from 'Constant';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';

export default function DispenserTankMappingForm() {
  const { user, selectedBranch } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { id } = useParams();

  const isEdit = Boolean(id);

  // ==========================================================
  // FORM STATE
  // ==========================================================

  const [formData, setFormData] = useState({
    dispenserId: '',
    tankId: '',
    nozzleId: '',
    fuelType: '',
    status: 'ACTIVE',
  });

  // ==========================================================
  // DATA STATE
  // ==========================================================

  const [dispensers, setDispensers] = useState([]);
  const [tanks, setTanks] = useState([]);
  const [nozzles, setNozzles] = useState([]);

  // ==========================================================
  // LOADING STATE
  // ==========================================================

  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  // ==========================================================
  // ERROR
  // ==========================================================

  const [error, setError] = useState(null);

  // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  useEffect(() => {
    if (!selectedBranch?.id || !user?.tenantId) {
      setPageLoading(false);
      return;
    }

    loadMasterData();
  }, [
    selectedBranch?.id,
    user?.tenantId,
  ]);

  // ==========================================================
  // LOAD ALL MASTER DATA
  // ==========================================================

  const loadMasterData = async () => {
    setPageLoading(true);
    setError(null);

    try {
      await Promise.all([
        fetchDispensers(),
        fetchTanks(),
        fetchNozzles(),
      ]);

      if (isEdit) {
        await fetchMapping();
      }
    } catch (err) {
      console.error(
        'Error loading mapping data:',
        err
      );

      setError(
        err.message ||
          'Failed to load mapping data'
      );
    } finally {
      setPageLoading(false);
    }
  };

  // ==========================================================
  // FETCH DISPENSERS
  //
  // GET /api/dispenser?tenantId=8&branchId=8
  // ==========================================================

  const fetchDispensers = async () => {
    try {
      const token =
        localStorage.getItem('token');

      const tenantId =
        user?.tenantId;

      const branchId =
        selectedBranch?.id;

      if (!tenantId || !branchId) {
        setDispensers([]);
        return [];
      }

      const url =
        `${PMS_BL_URL}/api/dispenser` +
        `?tenantId=${encodeURIComponent(tenantId)}` +
        `&branchId=${encodeURIComponent(branchId)}`;

      console.log(
        'Fetching dispensers:',
        url
      );

      const response = await fetch(
        url,
        {
          method: 'GET',
          headers: {
            Authorization:
              `Bearer ${token}`,
            'Content-Type':
              'application/json',
          },
        }
      );

      if (!response.ok) {
        const errorText =
          await response.text();

        throw new Error(
          errorText ||
            'Failed to load dispensers'
        );
      }

      const data =
        await response.json();

      console.log(
        'Dispenser API Response:',
        data
      );

      const list =
        Array.isArray(data)
          ? data
          : [];

      setDispensers(list);

      return list;
    } catch (err) {
      console.error(
        'Error fetching dispensers:',
        err
      );

      setDispensers([]);

      throw err;
    }
  };

  // ==========================================================
  // FETCH TANKS
  //
  // GET /api/tank?tenantId=8&branchId=8
  // ==========================================================

  const fetchTanks = async () => {
    try {
      const token =
        localStorage.getItem('token');

      const tenantId =
        user?.tenantId;

      const branchId =
        selectedBranch?.id;

      if (!tenantId || !branchId) {
        setTanks([]);
        return [];
      }

      const url =
        `${PMS_BL_URL}/api/tank` +
        `?tenantId=${encodeURIComponent(tenantId)}` +
        `&branchId=${encodeURIComponent(branchId)}`;

      console.log(
        'Fetching tanks:',
        url
      );

      const response = await fetch(
        url,
        {
          method: 'GET',
          headers: {
            Authorization:
              `Bearer ${token}`,
            'Content-Type':
              'application/json',
          },
        }
      );

      if (!response.ok) {
        const errorText =
          await response.text();

        throw new Error(
          errorText ||
            'Failed to load tanks'
        );
      }

      const data =
        await response.json();

      console.log(
        'Tank API Response:',
        data
      );

      const list =
        Array.isArray(data)
          ? data
          : [];

      setTanks(list);

      return list;
    } catch (err) {
      console.error(
        'Error fetching tanks:',
        err
      );

      setTanks([]);

      throw err;
    }
  };

  // ==========================================================
  // FETCH NOZZLES
  //
  // GET /api/nozzle?tenantId=8&branchId=8
  //
  // IMPORTANT:
  // Nozzle is independent.
  //
  // DO NOT filter by dispenserId.
  // DO NOT filter by tankId.
  // ==========================================================

  const fetchNozzles = async () => {
    try {
      const token =
        localStorage.getItem('token');

      const tenantId =
        user?.tenantId;

      const branchId =
        selectedBranch?.id;

      // ------------------------------------------------------
      // Validate tenant
      // ------------------------------------------------------

      if (!tenantId) {
        console.error(
          'Tenant ID not available'
        );

        setNozzles([]);

        return [];
      }

      // ------------------------------------------------------
      // Validate branch
      // ------------------------------------------------------

      if (!branchId) {
        console.error(
          'Branch ID not available'
        );

        setNozzles([]);

        return [];
      }

      // ------------------------------------------------------
      // URL
      // ------------------------------------------------------

      const url =
        `${PMS_BL_URL}/api/nozzle` +
        `?tenantId=${encodeURIComponent(tenantId)}` +
        `&branchId=${encodeURIComponent(branchId)}`;

      console.log(
        'Fetching nozzles:',
        url
      );

      // ------------------------------------------------------
      // REQUEST
      // ------------------------------------------------------

      const response = await fetch(
        url,
        {
          method: 'GET',
          headers: {
            Authorization:
              `Bearer ${token}`,
            'Content-Type':
              'application/json',
          },
        }
      );

      // ------------------------------------------------------
      // ERROR
      // ------------------------------------------------------

      if (!response.ok) {
        const errorText =
          await response.text();

        console.error(
          'Nozzle API Error:',
          response.status,
          errorText
        );

        throw new Error(
          errorText ||
            `Failed to load nozzles. Status: ${response.status}`
        );
      }

      // ------------------------------------------------------
      // RESPONSE
      // ------------------------------------------------------

      const data =
        await response.json();

      console.log(
        'Nozzle API Response:',
        data
      );

      // ------------------------------------------------------
      // NORMALIZE
      // ------------------------------------------------------

      const nozzleList =
        Array.isArray(data)
          ? data
          : [];

      // ------------------------------------------------------
      // SAVE STATE
      // ------------------------------------------------------

      setNozzles(nozzleList);

      console.log(
        'Nozzles loaded:',
        nozzleList.length
      );

      return nozzleList;

    } catch (err) {
      console.error(
        'Error fetching nozzles:',
        err
      );

      setNozzles([]);

      throw err;
    }
  };

  // ==========================================================
  // FETCH EXISTING MAPPING
  // ==========================================================

  const fetchMapping = async () => {
    try {
      const token =
        localStorage.getItem('token');

      if (!id) {
        return;
      }

      const response =
        await fetch(
          `${PMS_BL_URL}/api/dispenser-tank-mapping/${id}`,
          {
            method: 'GET',
            headers: {
              Authorization:
                `Bearer ${token}`,
              'Content-Type':
                'application/json',
            },
          }
        );

      if (!response.ok) {
        const errorText =
          await response.text();

        throw new Error(
          errorText ||
            'Failed to load mapping'
        );
      }

      const data =
        await response.json();

      console.log(
        'Mapping API Response:',
        data
      );

      setFormData({
        dispenserId:
          data.dispenserId
            ? String(data.dispenserId)
            : '',

        tankId:
          data.tankId
            ? String(data.tankId)
            : '',

        nozzleId:
          data.nozzleId
            ? String(data.nozzleId)
            : '',

        fuelType:
          data.fuelType || '',

        status:
          data.status || 'ACTIVE',
      });

    } catch (err) {
      console.error(
        'Error fetching mapping:',
        err
      );

      throw err;
    }
  };

  // ==========================================================
  // HANDLE CHANGE
  // ==========================================================

  const handleChange = (event) => {
    const {
      name,
      value,
    } = event.target;

    setFormData(
      (previous) => ({
        ...previous,
        [name]: value,
      })
    );

    if (error) {
      setError(null);
    }
  };

  // ==========================================================
  // VALIDATE
  // ==========================================================

  const validateForm = () => {
    if (!selectedBranch?.id) {
      return 'Please select a branch.';
    }

    if (!formData.dispenserId) {
      return 'Please select a dispenser.';
    }

    if (!formData.tankId) {
      return 'Please select a tank.';
    }

    if (!formData.nozzleId) {
      return 'Please select a nozzle.';
    }

    if (!formData.status) {
      return 'Please select a status.';
    }

    return null;
  };

  // ==========================================================
  // SAVE MAPPING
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

      if (!tenantId || !branchId) {
        throw new Error(
          'Tenant or branch information is missing.'
        );
      }

      // ======================================================
      // PAYLOAD
      //
      // The mapping establishes the relationship.
      //
      // Nozzle itself does NOT contain the relationship.
      // ======================================================

      const payload = {
        tenantId: Number(tenantId),

        branchId: Number(branchId),

        dispenserId:
          Number(formData.dispenserId),

        tankId:
          Number(formData.tankId),

        nozzleId:
          Number(formData.nozzleId),

        fuelType:
          formData.fuelType || null,

        status:
          formData.status,
      };

      console.log(
        'Saving dispenser tank mapping:',
        payload
      );

      // ======================================================
      // API URL
      // ======================================================

      const url = isEdit
        ? `${PMS_BL_URL}/api/dispenser-tank-mapping/${id}`
        : `${PMS_BL_URL}/api/dispenser-tank-mapping`;

      const method = isEdit
        ? 'PUT'
        : 'POST';

      // ======================================================
      // REQUEST
      // ======================================================

      const response =
        await fetch(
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
      // ERROR
      // ======================================================

      if (!response.ok) {
        const errorText =
          await response.text();

        throw new Error(
          errorText ||
            'Failed to save dispenser tank mapping'
        );
      }

      // ======================================================
      // SUCCESS
      // ======================================================

      showToast(
        isEdit
          ? 'Mapping updated successfully!'
          : 'Mapping created successfully!',
        'success'
      );

      navigate(
        '/fuel/dispenser-tank-mapping'
      );

    } catch (err) {
      console.error(
        'Error saving mapping:',
        err
      );

      const message =
        err.message ||
        'Failed to save mapping';

      setError(message);

      showToast(
        message,
        'error'
      );

    } finally {
      setLoading(false);
    }
  };

  // ==========================================================
  // RESET
  // ==========================================================

  const handleReset = () => {
    setFormData({
      dispenserId: '',
      tankId: '',
      nozzleId: '',
      fuelType: '',
      status: 'ACTIVE',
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

    navigate(
      '/fuel/dispenser-tank-mapping'
    );
  };


  const handleTankChange = (event) => {
    const tankId = event.target.value;

    const selectedTank = tanks.find(
      (tank) => String(tank.id) === String(tankId)
    );

    setFormData((previous) => ({
      ...previous,
      tankId: tankId,
      fuelType: selectedTank?.fuelType?.name || '',
    }));

    console.log('Selected Tank:', selectedTank);
    console.log(
      'Selected Fuel Type:',
      selectedTank?.fuelType?.name
    );

    if (error) {
      setError(null);
    }
  };
  // ==========================================================
  // LOADING
  // ==========================================================

  if (pageLoading) {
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
          to="/fuel/dispenser-tank-mapping"
          variant="subtitle2"
          color="inherit"
          className="link-breadcrumb"
        >
          Dispenser Tank Mapping
        </Typography>

        <Typography
          variant="subtitle2"
          color="primary"
          className="link-breadcrumb"
        >
          {isEdit
            ? 'Edit Mapping'
            : 'Add Mapping'}
        </Typography>

      </Breadcrumb>

      {/* ======================================================
          CARD
      ====================================================== */}

      <Card>

        <CardHeader
          title={
            isEdit
              ? 'Edit Dispenser Tank Mapping'
              : 'Add Dispenser Tank Mapping'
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

          {/* ==================================================
              SELECTED BRANCH
          ================================================== */}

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
                : 'No branch selected'}
            </Typography>

          </Box>

          {/* ==================================================
              FORM
          ================================================== */}

          <form
            onSubmit={handleSubmit}
          >

            <Grid
              container
              spacing={3}
            >

              {/* ==============================================
                  DISPENSER
              ============================================== */}

              <Grid
                item
                xs={12}
                sm={6}
              >

                <FormControl
                  fullWidth
                  required
                  disabled={
                    loading ||
                    !selectedBranch?.id
                  }
                >

                  <InputLabel id="dispenser-label">
                    Dispenser
                  </InputLabel>

                  <Select
                    labelId="dispenser-label"
                    name="dispenserId"
                    value={
                      formData.dispenserId ||
                      ''
                    }
                    onChange={
                      handleChange
                    }
                    label="Dispenser"
                  >

                    <MenuItem value="">
                      Select Dispenser
                    </MenuItem>

                    {dispensers
                      .filter(
                        (dispenser) =>
                          !dispenser.status ||
                          dispenser.status ===
                            'ACTIVE'
                      )
                      .map(
                        (dispenser) => (
                          <MenuItem
                            key={
                              dispenser.id
                            }
                            value={
                              dispenser.id
                            }
                          >
                            {dispenser.name ||
                              dispenser.dispenserCode ||
                              `Dispenser ${dispenser.id}`}
                          </MenuItem>
                        )
                      )}

                  </Select>

                </FormControl>

              </Grid>

              {/* ==============================================
                  TANK
              ============================================== */}

              <Grid item xs={12} sm={6}>
                  <FormControl
                    fullWidth
                    required
                    disabled={loading || !selectedBranch?.id}
                  >
                    <InputLabel id="tank-label">
                      Tank
                    </InputLabel>

                    <Select
                      labelId="tank-label"
                      name="tankId"
                      value={formData.tankId || ''}
                      onChange={handleTankChange}
                      label="Tank"
                    >
                      <MenuItem value="">
                        Select Tank
                      </MenuItem>

                      {tanks
                        .filter((tank) => tank.isActive !== false)
                        .map((tank) => (
                          <MenuItem
                            key={tank.id}
                            value={tank.id}
                          >
                            {tank.tankName || tank.name}
                            {' - '}
                            {tank.fuelType?.name || 'Unknown Fuel'}
                          </MenuItem>
                        ))}
                    </Select>
                  </FormControl>
                </Grid>

              {/* ==============================================
                  NOZZLE
              ============================================== */}

              <Grid
                item
                xs={12}
                sm={6}
              >

                <FormControl
                  fullWidth
                  required
                  disabled={
                    loading ||
                    !selectedBranch?.id
                  }
                >

                  <InputLabel id="nozzle-label">
                    Nozzle
                  </InputLabel>

                  <Select
                    labelId="nozzle-label"
                    name="nozzleId"
                    value={
                      formData.nozzleId ||
                      ''
                    }
                    onChange={
                      handleChange
                    }
                    label="Nozzle"
                  >

                    <MenuItem value="">
                      Select Nozzle
                    </MenuItem>

                    {/* IMPORTANT:
                        No dispenserId filter here.
                        No tankId filter here.
                    */}

                    {nozzles
                      .filter(
                        (nozzle) =>
                          nozzle.status ===
                            'ACTIVE'
                      )
                      .map(
                        (nozzle) => (
                          <MenuItem
                            key={
                              nozzle.id
                            }
                            value={
                              nozzle.id
                            }
                          >
                            {nozzle.nozzleName ||
                              'Nozzle'}
                            {' - '}
                            {
                              nozzle.nozzleNumber
                            }
                          </MenuItem>
                        )
                      )}

                  </Select>

                </FormControl>

                {nozzles.length === 0 && (
                  <Typography
                    variant="caption"
                    color="error"
                    sx={{
                      mt: 1,
                      display:
                        'block',
                    }}
                  >
                    No active nozzles
                    found for the
                    selected branch.
                  </Typography>
                )}

              </Grid>

              {/* ==============================================
                  FUEL TYPE
              ============================================== */}

              <Grid
                item
                xs={12}
                sm={6}
              >

                <TextField
                  fullWidth
                  label="Fuel Type"
                  name="fuelType"
                  value={
                    formData.fuelType
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="e.g. PETROL"
                  disabled={loading}
                />

              </Grid>

              {/* ==============================================
                  STATUS
              ============================================== */}

              <Grid
                item
                xs={12}
                sm={6}
              >

                <FormControl
                  fullWidth
                  required
                  disabled={loading}
                >

                  <InputLabel id="status-label">
                    Status
                  </InputLabel>

                  <Select
                    labelId="status-label"
                    name="status"
                    value={
                      formData.status ||
                      'ACTIVE'
                    }
                    onChange={
                      handleChange
                    }
                    label="Status"
                  >

                    <MenuItem value="ACTIVE">
                      ACTIVE
                    </MenuItem>

                    <MenuItem value="INACTIVE">
                      INACTIVE
                    </MenuItem>

                  </Select>

                </FormControl>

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