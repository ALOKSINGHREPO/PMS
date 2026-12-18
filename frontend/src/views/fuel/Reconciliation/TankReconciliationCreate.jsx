
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon from '@mui/icons-material/Save';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import InventoryIcon from '@mui/icons-material/Inventory';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AssessmentIcon from '@mui/icons-material/Assessment';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

import { PMS_BL_URL } from 'Constant';

import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';

import Breadcrumb from 'component/Breadcrumb';


export default function TankReconciliationCreate() {

  const navigate = useNavigate();

  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();

  const tenantId = user?.tenantId;
  const branchId = selectedBranch?.id;


  // ---------------------------------------------------------
  // STATE
  // ---------------------------------------------------------

  const [tanks, setTanks] = useState([]);
  const [loadingTanks, setLoadingTanks] = useState(false);

  const [tankId, setTankId] = useState('');

  const [date, setDate] = useState(
    new Date().toISOString().split('T')[0]
  );

  const [openingStock, setOpeningStock] = useState('');
  const [purchases, setPurchases] = useState('');
  const [dispenserLitres, setDispenserLitres] = useState('');
  const [actualClosingStock, setActualClosingStock] = useState('');
  const [notes, setNotes] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);


  // ---------------------------------------------------------
  // LOAD TANKS
  // ---------------------------------------------------------

  useEffect(() => {

  if (!tenantId || !branchId) {
    setTanks([]);
    setTankId('');
    return;
  }

  const loadTanks = async () => {

    try {

      setLoadingTanks(true);
      setError(null);

      const token = localStorage.getItem('token');

      const response = await fetch(
        `${PMS_BL_URL}/api/tank/tenant/${tenantId}/branch/${branchId}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {

        const text = await response.text();

        throw new Error(
          text ||
          `Failed to load tanks (${response.status})`
        );
      }

      const data = await response.json();

      setTanks(Array.isArray(data) ? data : []);

    } catch (err) {

      setError(
        err.message ||
        'Failed to load tanks.'
      );

      showToast(
        err.message ||
        'Failed to load tanks',
        'error'
      );

    } finally {

      setLoadingTanks(false);
    }
  };

  loadTanks();

}, [tenantId, branchId]);


  // ---------------------------------------------------------
  // HELPERS
  // ---------------------------------------------------------

  const numberValue = (value) => {

    const number = Number(value);

    return Number.isFinite(number)
      ? number
      : 0;
  };


  const formatLitres = (value) => {

    return numberValue(value).toLocaleString(
      undefined,
      {
        minimumFractionDigits: 3,
        maximumFractionDigits: 3,
      }
    );
  };


  // ---------------------------------------------------------
  // CALCULATIONS
  // ---------------------------------------------------------

  const expectedClosingStock = useMemo(() => {

    return (
      numberValue(openingStock) +
      numberValue(purchases) -
      numberValue(dispenserLitres)
    );

  }, [
    openingStock,
    purchases,
    dispenserLitres,
  ]);


  const varianceLitres =
    numberValue(actualClosingStock) -
    expectedClosingStock;


  const variancePercentage =
    expectedClosingStock !== 0
      ? (
          Math.abs(varianceLitres) /
          Math.abs(expectedClosingStock)
        ) * 100
      : 0;


  const isReconciled =
    Math.abs(varianceLitres) < 0.001;


  const status =
    isReconciled
      ? 'RECONCILED'
      : 'VARIANCE';


  const selectedTank = tanks.find(
    tank =>
      String(
        tank.id ??
        tank.tankId
      ) === String(tankId)
  );


  // ---------------------------------------------------------
  // SUBMIT
  // ---------------------------------------------------------

  const handleSubmit = async () => {

    try {

      setError(null);


      if (!tenantId) {
        throw new Error(
          'Tenant ID is not available.'
        );
      }


      if (!branchId) {
        throw new Error(
          'Please select a branch.'
        );
      }


      if (!tankId) {
        throw new Error(
          'Please select a tank.'
        );
      }


      if (!date) {
        throw new Error(
          'Reconciliation date is required.'
        );
      }


      if (openingStock === '') {
        throw new Error(
          'Opening stock is required.'
        );
      }


      if (actualClosingStock === '') {
        throw new Error(
          'Actual physical tank measurement is required.'
        );
      }


      if (numberValue(openingStock) < 0) {
        throw new Error(
          'Opening stock cannot be negative.'
        );
      }


      if (numberValue(purchases) < 0) {
        throw new Error(
          'Purchases cannot be negative.'
        );
      }


      if (numberValue(dispenserLitres) < 0) {
        throw new Error(
          'Dispenser litres cannot be negative.'
        );
      }


      if (numberValue(actualClosingStock) < 0) {
        throw new Error(
          'Actual closing stock cannot be negative.'
        );
      }


      setSaving(true);


      const token =
        localStorage.getItem('token');


      const body = {

        tenantId,

        branchId,

        tankId:
          Number(tankId),

        reconciliationDate:
          date,

        openingStock:
          numberValue(openingStock),

        purchases:
          numberValue(purchases),

        dispenserLitres:
          numberValue(dispenserLitres),

        actualClosingStock:
          numberValue(actualClosingStock),

        notes:
          notes.trim() || null,
      };


      const response =
        await fetch(
          `${PMS_BL_URL}/api/tank-reconciliation`,
          {
            method: 'POST',

            headers: {
              Authorization:
                `Bearer ${token}`,

              'Content-Type':
                'application/json',
            },

            body:
              JSON.stringify(body),
          }
        );


      if (!response.ok) {

        const text =
          await response.text();

        throw new Error(
          text ||
          `Failed to save tank reconciliation (${response.status})`
        );
      }


      await response.json();


      showToast(
        'Tank reconciliation saved successfully',
        'success'
      );


      navigate(
        '/fuel/reconciliation/tank'
      );


    } catch (err) {

      setError(
        err.message ||
        'Failed to save reconciliation.'
      );

      showToast(
        err.message ||
        'Failed to save reconciliation',
        'error'
      );

    } finally {

      setSaving(false);
    }
  };


  // ---------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------

  return (
    <>
      <Breadcrumb>

        <Typography
          component={Link}
          to="/"
          variant="subtitle2"
        >
          Home
        </Typography>

        <Typography
          component={Link}
          to="/fuel/reconciliation/tank"
          variant="subtitle2"
        >
          Tank Reconciliation
        </Typography>

        <Typography
          variant="subtitle2"
          color="primary"
        >
          New
        </Typography>

      </Breadcrumb>


      <Card
        sx={{
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >

        <CardContent sx={{ p: { xs: 2, md: 3 } }}>

          {/* =================================================
              HEADER
          ================================================= */}

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: {
                xs: 'flex-start',
                md: 'center',
              },
              gap: 2,
              mb: 3,
              flexDirection: {
                xs: 'column',
                md: 'row',
              },
            }}
          >

            <Box>

              <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
              >

                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: 1.5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                  }}
                >
                  <LocalGasStationIcon />
                </Box>

                <Box>

                  <Typography variant="h4">
                    Tank Reconciliation
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Compare expected tank stock with
                    the physical tank measurement.
                  </Typography>

                </Box>

              </Stack>

            </Box>


            <Button
              component={Link}
              to="/fuel/reconciliation/tank"
              variant="outlined"
              startIcon={<ArrowBackIcon />}
            >
              Back
            </Button>

          </Box>


          {/* =================================================
              ERROR
          ================================================= */}

          {error && (

            <Alert
              severity="error"
              sx={{ mb: 3 }}
              onClose={() => setError(null)}
            >
              {error}
            </Alert>

          )}


          {/* =================================================
              RECONCILIATION INFORMATION
          ================================================= */}

          <Paper
            variant="outlined"
            sx={{
              p: { xs: 2, md: 2.5 },
              mb: 3,
              borderRadius: 2,
            }}
          >

            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ mb: 2 }}
            >

              <AssessmentIcon color="primary" />

              <Typography variant="h6">
                Reconciliation Information
              </Typography>

            </Stack>


            <Divider sx={{ mb: 2.5 }} />


            <Grid container spacing={2}>

              {/* TANK */}

              <Grid item xs={12} md={6}>

                <TextField
                  fullWidth
                  required
                  select
                  label="Tank"
                  value={tankId}
                  onChange={(e) =>
                    setTankId(e.target.value)
                  }
                  disabled={
                    loadingTanks ||
                    !tenantId ||
                    !branchId
                  }
                  helperText={
                    loadingTanks
                      ? 'Loading tanks...'
                      : selectedTank
                        ? `Selected tank: ${
                            selectedTank.name ??
                            selectedTank.tankName ??
                            `Tank ${selectedTank.id}`
                          }`
                        : 'Select the tank being reconciled'
                  }
                >

                  {loadingTanks ? (

                    <MenuItem disabled>
                      <CircularProgress
                        size={18}
                        sx={{ mr: 1 }}
                      />
                      Loading tanks...
                    </MenuItem>

                  ) : tanks.length === 0 ? (

                    <MenuItem disabled>
                      No tanks available for this branch
                    </MenuItem>

                  ) : (

                    tanks.map((tank) => {

                      const id =
                        tank.id ??
                        tank.tankId;

                      const name =
                        tank.name ??
                        tank.tankName ??
                        tank.code ??
                        `Tank ${id}`;

                      return (
                        <MenuItem
                          key={id}
                          value={id}
                        >
                          {name}
                        </MenuItem>
                      );

                    })

                  )}

                </TextField>

              </Grid>


              {/* DATE */}

              <Grid item xs={12} md={6}>

                <TextField
                  fullWidth
                  required
                  type="date"
                  label="Reconciliation Date"
                  value={date}
                  onChange={(e) =>
                    setDate(e.target.value)
                  }
                  InputLabelProps={{
                    shrink: true,
                  }}
                />

              </Grid>

            </Grid>

          </Paper>


          {/* =================================================
              STOCK MOVEMENT
          ================================================= */}

          <Paper
            variant="outlined"
            sx={{
              p: { xs: 2, md: 2.5 },
              mb: 3,
              borderRadius: 2,
            }}
          >

            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ mb: 2 }}
            >

              <InventoryIcon color="primary" />

              <Box>

                <Typography variant="h6">
                  Tank Stock Movement
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Enter the stock movement used to
                  calculate expected closing stock.
                </Typography>

              </Box>

            </Stack>


            <Divider sx={{ mb: 2.5 }} />


            <Grid container spacing={2}>

              {/* OPENING */}

              <Grid item xs={12} sm={6} md={3}>

                <TextField
                  fullWidth
                  required
                  label="Opening Stock"
                  type="number"
                  value={openingStock}
                  onChange={(e) =>
                    setOpeningStock(e.target.value)
                  }
                  inputProps={{
                    min: 0,
                    step: '0.001',
                  }}
                  InputProps={{
                    endAdornment: (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        L
                      </Typography>
                    ),
                  }}
                />

              </Grid>


              {/* PURCHASES */}

              <Grid item xs={12} sm={6} md={3}>

                <TextField
                  fullWidth
                  label="Purchases"
                  type="number"
                  value={purchases}
                  onChange={(e) =>
                    setPurchases(e.target.value)
                  }
                  inputProps={{
                    min: 0,
                    step: '0.001',
                  }}
                  InputProps={{
                    endAdornment: (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        L
                      </Typography>
                    ),
                  }}
                />

              </Grid>


              {/* DISPENSER */}

              <Grid item xs={12} sm={6} md={3}>

                <TextField
                  fullWidth
                  label="Dispenser Litres"
                  type="number"
                  value={dispenserLitres}
                  onChange={(e) =>
                    setDispenserLitres(
                      e.target.value
                    )
                  }
                  inputProps={{
                    min: 0,
                    step: '0.001',
                  }}
                  InputProps={{
                    endAdornment: (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        L
                      </Typography>
                    ),
                  }}
                />

              </Grid>


              {/* ACTUAL */}

              <Grid item xs={12} sm={6} md={3}>

                <TextField
                  fullWidth
                  required
                  label="Physical Tank Stock"
                  type="number"
                  value={actualClosingStock}
                  onChange={(e) =>
                    setActualClosingStock(
                      e.target.value
                    )
                  }
                  inputProps={{
                    min: 0,
                    step: '0.001',
                  }}
                  helperText="Dip / physical measurement"
                  InputProps={{
                    endAdornment: (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        L
                      </Typography>
                    ),
                  }}
                />

              </Grid>

            </Grid>


            {/* FORMULA */}

            <Box
              sx={{
                mt: 2.5,
                p: 1.5,
                borderRadius: 1.5,
                bgcolor: 'action.hover',
              }}
            >

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Expected Closing Stock =
                Opening Stock + Purchases − Dispenser
                Litres
              </Typography>

            </Box>

          </Paper>


          {/* =================================================
              RESULT
          ================================================= */}

          <Paper
            variant="outlined"
            sx={{
              p: { xs: 2, md: 2.5 },
              mb: 3,
              borderRadius: 2,
              borderWidth: 1.5,
              borderColor:
                isReconciled
                  ? 'success.main'
                  : 'warning.main',
              bgcolor:
                isReconciled
                  ? 'success.50'
                  : 'warning.50',
            }}
          >

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: {
                  xs: 'flex-start',
                  sm: 'center',
                },
                gap: 2,
                flexDirection: {
                  xs: 'column',
                  sm: 'row',
                },
              }}
            >

              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
              >

                {isReconciled ? (
                  <CheckCircleIcon
                    color="success"
                  />
                ) : (
                  <WarningAmberIcon
                    color="warning"
                  />
                )}

                <Box>

                  <Typography variant="h6">
                    Reconciliation Result
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Automatic comparison of expected
                    and physical stock.
                  </Typography>

                </Box>

              </Stack>


              <Chip
                icon={
                  isReconciled
                    ? <CheckCircleIcon />
                    : <WarningAmberIcon />
                }
                label={status}
                color={
                  isReconciled
                    ? 'success'
                    : 'warning'
                }
                variant="filled"
              />

            </Box>


            <Divider sx={{ my: 2.5 }} />


            <Grid container spacing={2}>

              {/* EXPECTED */}

              <Grid item xs={12} sm={6} md={3}>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: 'background.paper',
                    height: '100%',
                  }}
                >

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    Expected Closing Stock
                  </Typography>

                  <Typography
                    variant="h5"
                    fontWeight={700}
                    sx={{ mt: 0.5 }}
                  >
                    {formatLitres(
                      expectedClosingStock
                    )}{' '}
                    <Typography
                      component="span"
                      variant="body2"
                      color="text.secondary"
                    >
                      L
                    </Typography>
                  </Typography>

                </Box>

              </Grid>


              {/* ACTUAL */}

              <Grid item xs={12} sm={6} md={3}>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: 'background.paper',
                    height: '100%',
                  }}
                >

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    Physical Tank Stock
                  </Typography>

                  <Typography
                    variant="h5"
                    fontWeight={700}
                    sx={{ mt: 0.5 }}
                  >
                    {formatLitres(
                      actualClosingStock
                    )}{' '}
                    <Typography
                      component="span"
                      variant="body2"
                      color="text.secondary"
                    >
                      L
                    </Typography>
                  </Typography>

                </Box>

              </Grid>


              {/* VARIANCE */}

              <Grid item xs={12} sm={6} md={3}>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: 'background.paper',
                    height: '100%',
                  }}
                >

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    Variance
                  </Typography>

                  <Typography
                    variant="h5"
                    fontWeight={700}
                    sx={{ mt: 0.5 }}
                    color={
                      isReconciled
                        ? 'success.main'
                        : 'warning.main'
                    }
                  >
                    {varianceLitres > 0
                      ? '+'
                      : ''}
                    {formatLitres(
                      varianceLitres
                    )}{' '}
                    <Typography
                      component="span"
                      variant="body2"
                      color="text.secondary"
                    >
                      L
                    </Typography>
                  </Typography>

                </Box>

              </Grid>


              {/* VARIANCE % */}

              <Grid item xs={12} sm={6} md={3}>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: 'background.paper',
                    height: '100%',
                  }}
                >

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    Variance %
                  </Typography>

                  <Typography
                    variant="h5"
                    fontWeight={700}
                    sx={{ mt: 0.5 }}
                    color={
                      isReconciled
                        ? 'success.main'
                        : 'warning.main'
                    }
                  >
                    {variancePercentage.toFixed(2)}%
                  </Typography>

                </Box>

              </Grid>

            </Grid>


            {/* STATUS MESSAGE */}

            <Box sx={{ mt: 2.5 }}>

              {isReconciled ? (

                <Alert
                  severity="success"
                  icon={<CheckCircleIcon />}
                >
                  Physical tank stock matches the
                  calculated expected closing stock.
                </Alert>

              ) : (

                <Alert
                  severity="warning"
                  icon={<WarningAmberIcon />}
                >
                  There is a difference of{' '}
                  <strong>
                    {formatLitres(
                      Math.abs(varianceLitres)
                    )}{' '}
                    litres
                  </strong>{' '}
                  between expected and physical
                  tank stock.
                </Alert>

              )}

            </Box>

          </Paper>


          {/* =================================================
              NOTES
          ================================================= */}

          <Paper
            variant="outlined"
            sx={{
              p: { xs: 2, md: 2.5 },
              mb: 3,
              borderRadius: 2,
            }}
          >

            <Typography
              variant="h6"
              sx={{ mb: 2 }}
            >
              Notes
            </Typography>

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Reconciliation Notes"
              placeholder="Enter any explanation for the variance, physical measurement, delivery adjustment, etc."
              value={notes}
              onChange={(e) =>
                setNotes(e.target.value)
              }
            />

          </Paper>


          {/* =================================================
              ACTIONS
          ================================================= */}

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 1.5,
              flexDirection: {
                xs: 'column-reverse',
                sm: 'row',
              },
            }}
          >

            <Button
              component={Link}
              to="/fuel/reconciliation/tank"
              variant="outlined"
              disabled={saving}
            >
              Cancel
            </Button>


            <Button
              variant="contained"
              startIcon={
                saving ? (
                  <CircularProgress
                    size={20}
                    color="inherit"
                  />
                ) : (
                  <SaveIcon />
                )
              }
              onClick={handleSubmit}
              disabled={
                saving ||
                loadingTanks ||
                !tankId ||
                !date ||
                openingStock === '' ||
                actualClosingStock === ''
              }
            >
              {saving
                ? 'Saving...'
                : 'Save Reconciliation'}
            </Button>

          </Box>

        </CardContent>

      </Card>
    </>
  );
}

