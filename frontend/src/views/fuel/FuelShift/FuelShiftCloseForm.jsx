import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  Typography,
  Alert,
  Divider,
  CircularProgress,
  Paper,
} from '@mui/material';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon from '@mui/icons-material/Save';

import { PMS_BL_URL } from 'Constant';

import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';

import Breadcrumb from 'component/Breadcrumb';


export default function FuelShiftClose() {

  const { id } = useParams();

  const navigate = useNavigate();

  const { user, selectedBranch } = useAuth();

  const { showToast } = useToast();


  // ==========================================================
  // STATE
  // ==========================================================

  const [shift, setShift] = useState(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState(null);


  const [closingMeter, setClosingMeter] = useState('');

  const [notes, setNotes] = useState('');


  // Payment fields

  const [cashCollected, setCashCollected] = useState('');

  const [upiCollected, setUpiCollected] = useState('');

  const [cardCollected, setCardCollected] = useState('');

  const [creditCollected, setCreditCollected] = useState('');


  // ==========================================================
  // IDS
  // ==========================================================

  const tenantId = user?.tenantId;

  const branchId = selectedBranch?.id;


  // ==========================================================
  // NUMBER HELPER
  // ==========================================================

  const numberValue = (value) => {

    if (
      value === null ||
      value === undefined ||
      value === ''
    ) {
      return 0;
    }

    const number = Number(value);

    return isNaN(number) ? 0 : number;
  };


  // ==========================================================
  // FORMAT MONEY
  // ==========================================================

  const formatMoney = (value) => {

    return numberValue(value).toLocaleString(
      'en-IN',
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );

  };


  // ==========================================================
  // FETCH SHIFT
  // ==========================================================

  const fetchShift = async () => {

    try {

      setLoading(true);

      setError(null);


      if (!tenantId) {

        setError('Tenant ID is not available.');

        return;
      }


      if (!branchId) {

        setError('Please select a branch.');

        return;
      }


      if (!id) {

        setError('Shift ID is missing.');

        return;
      }


      const token =
        localStorage.getItem('token');


      const url =
        `${PMS_BL_URL}/api/fuel-shift/` +
        `${tenantId}/` +
        `${branchId}/` +
        `${id}`;


      console.log(
        'Fetching shift:',
        url
      );


      const response =
        await fetch(
          url,
          {
            method: 'GET',

            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        );


      if (!response.ok) {

        const text =
          await response.text();

        console.error(
          'Fetch shift error:',
          response.status,
          text
        );

        throw new Error(
          text ||
          `Failed to load shift (${response.status})`
        );
      }


      const data =
        await response.json();


      console.log(
        'Shift response:',
        data
      );


      setShift(data);


      // Existing values

      setClosingMeter(
        data.closingMeter ?? ''
      );

      setNotes(
        data.notes ?? ''
      );


      // Payment values

      setCashCollected(
        data.cashCollected ?? ''
      );

      setUpiCollected(
        data.upiCollected ?? ''
      );

      setCardCollected(
        data.cardCollected ?? ''
      );

      setCreditCollected(
        data.creditCollected ?? ''
      );


    } catch (err) {

      console.error(
        'Error loading shift:',
        err
      );


      setError(
        err.message ||
        'Failed to load shift.'
      );


      showToast(
        'Failed to load shift',
        'error'
      );


    } finally {

      setLoading(false);

    }

  };


  // ==========================================================
  // LOAD SHIFT
  // ==========================================================

  useEffect(() => {

    if (
      tenantId &&
      branchId &&
      id
    ) {

      fetchShift();

    }

  }, [
    tenantId,
    branchId,
    id
  ]);


  // ==========================================================
  // CALCULATE LITRES SOLD
  // ==========================================================

  const openingMeter =
    numberValue(
      shift?.openingMeter
    );


  const closingMeterValue =
    numberValue(
      closingMeter
    );


  const litresSold =
    closingMeterValue >= openingMeter
      ? closingMeterValue - openingMeter
      : 0;


  // ==========================================================
  // EXPECTED SALES
  // ==========================================================

  const expectedSalesAmount =
    numberValue(
      shift?.expectedSalesAmount
    );


  // ==========================================================
  // TOTAL PAYMENT
  // ==========================================================

  const totalCollected =
    numberValue(cashCollected) +
    numberValue(upiCollected) +
    numberValue(cardCollected) +
    numberValue(creditCollected);


  // ==========================================================
  // DIFFERENCE
  // ==========================================================

  const differenceAmount =
    totalCollected -
    expectedSalesAmount;


  // ==========================================================
  // CLOSE SHIFT
  // ==========================================================

  const handleCloseShift = async () => {

    try {

      setError(null);


      // ------------------------------------------------------
      // VALIDATION
      // ------------------------------------------------------

      if (!closingMeter) {

        setError(
          'Please enter closing meter.'
        );

        return;
      }


      if (
        closingMeterValue <
        openingMeter
      ) {

        setError(
          'Closing meter cannot be less than opening meter.'
        );

        return;
      }


      // ------------------------------------------------------
      // PAYMENT VALIDATION
      // ------------------------------------------------------

      if (
        numberValue(cashCollected) < 0 ||
        numberValue(upiCollected) < 0 ||
        numberValue(cardCollected) < 0 ||
        numberValue(creditCollected) < 0
      ) {

        setError(
          'Payment amounts cannot be negative.'
        );

        return;
      }


      // ------------------------------------------------------
      // CONFIRM
      // ------------------------------------------------------

      const confirmed =
        window.confirm(
          'Are you sure you want to close this shift?'
        );


      if (!confirmed) {

        return;
      }


      setSaving(true);


      const token =
        localStorage.getItem('token');


      // ------------------------------------------------------
      // REQUEST BODY
      // ------------------------------------------------------

      const requestBody = {

        closingMeter:
          closingMeterValue,

        litresSold:
          litresSold,

        notes:
          notes || null,


        expectedSalesAmount:
          expectedSalesAmount,


        cashCollected:
          numberValue(cashCollected),

        upiCollected:
          numberValue(upiCollected),

        cardCollected:
          numberValue(cardCollected),

        creditCollected:
          numberValue(creditCollected),


        totalCollected:
          totalCollected,

        differenceAmount:
          differenceAmount,

      };


      console.log(
        'Closing shift request:',
        requestBody
      );


      // ------------------------------------------------------
      // API
      // ------------------------------------------------------

      const url =
        `${PMS_BL_URL}/api/fuel-shift/` +
        `${tenantId}/` +
        `${branchId}/` +
        `${id}/close`;


      const response =
        await fetch(
          url,
          {
            method: 'PUT',

            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },

            body:
              JSON.stringify(
                requestBody
              ),
          }
        );


      // ------------------------------------------------------
      // ERROR
      // ------------------------------------------------------

      if (!response.ok) {

        const text =
          await response.text();

        console.error(
          'Close shift error:',
          response.status,
          text
        );


        let message =
          `Failed to close shift (${response.status})`;


        try {

          const errorData =
            JSON.parse(text);

          message =
            errorData.message ||
            errorData.error ||
            message;

        } catch (e) {

          if (text) {
            message = text;
          }

        }


        throw new Error(message);
      }


      // ------------------------------------------------------
      // SUCCESS
      // ------------------------------------------------------

      const result =
        await response.json();


      console.log(
        'Close shift response:',
        result
      );


      showToast(
        'Shift closed successfully',
        'success'
      );


      navigate(
        '/fuel/fuel-shifts'
      );


    } catch (err) {

      console.error(
        'Error closing shift:',
        err
      );


      setError(
        err.message ||
        'Failed to close shift.'
      );


      showToast(
        err.message ||
        'Failed to close shift',
        'error'
      );


    } finally {

      setSaving(false);

    }

  };


  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {

    return (

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 400,
        }}
      >

        <CircularProgress />

      </Box>

    );

  }


  // ==========================================================
  // PAGE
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
          to="/fuel/fuel-shifts"
          variant="subtitle2"
          color="inherit"
          className="link-breadcrumb"
        >
          Fuel Shifts
        </Typography>


        <Typography
          variant="subtitle2"
          color="primary"
          className="link-breadcrumb"
        >
          Close Shift
        </Typography>

      </Breadcrumb>


      <Card>

        <CardContent>

          {/* ==================================================
              HEADER
          ================================================== */}

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 3,
            }}
          >

            <Box>

              <Typography variant="h4">
                Close Shift
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Enter closing meter and payment collection details
              </Typography>

            </Box>


            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              component={Link}
              to="/fuel/fuel-shifts"
            >
              Back
            </Button>

          </Box>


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
              SHIFT INFORMATION
          ================================================== */}

          <Paper
            variant="outlined"
            sx={{
              p: 2,
              mb: 3,
            }}
          >

            <Typography
              variant="h6"
              sx={{ mb: 2 }}
            >
              Shift Information
            </Typography>


            <Grid container spacing={2}>

              <Grid item xs={12} sm={6} md={3}>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Shift Number
                </Typography>

                <Typography fontWeight={600}>
                  {shift?.shiftNumber || '-'}
                </Typography>

              </Grid>


              <Grid item xs={12} sm={6} md={3}>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Nozzle Man
                </Typography>

                <Typography fontWeight={600}>
                  {shift?.staffName ||
                    shift?.staffId ||
                    '-'}
                </Typography>

              </Grid>


              <Grid item xs={12} sm={6} md={3}>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Dispenser
                </Typography>

                <Typography fontWeight={600}>
                  {shift?.dispenserName ||
                    shift?.dispenserId ||
                    '-'}
                </Typography>

              </Grid>


              <Grid item xs={12} sm={6} md={3}>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Fuel Type
                </Typography>

                <Typography fontWeight={600}>
                  {shift?.fuelTypeName ||
                    '-'}
                </Typography>

              </Grid>

            </Grid>

          </Paper>


          {/* ==================================================
              METER SECTION
          ================================================== */}

          <Paper
            variant="outlined"
            sx={{
              p: 2,
              mb: 3,
            }}
          >

            <Typography
              variant="h6"
              sx={{ mb: 2 }}
            >
              Meter Reading
            </Typography>


            <Grid container spacing={2}>

              <Grid item xs={12} md={4}>

                <TextField
                  fullWidth
                  label="Opening Meter"
                  value={openingMeter}
                  InputProps={{
                    readOnly: true,
                  }}
                />

              </Grid>


              <Grid item xs={12} md={4}>

                <TextField
                  fullWidth
                  required
                  type="number"
                  label="Closing Meter"
                  value={closingMeter}
                  onChange={(e) =>
                    setClosingMeter(
                      e.target.value
                    )
                  }
                  inputProps={{
                    min: openingMeter,
                    step: '0.001',
                  }}
                />

              </Grid>


              <Grid item xs={12} md={4}>

                <TextField
                  fullWidth
                  label="Litres Sold"
                  value={litresSold.toFixed(3)}
                  InputProps={{
                    readOnly: true,
                  }}
                />

              </Grid>

            </Grid>

          </Paper>


          {/* ==================================================
              PAYMENT SECTION
          ================================================== */}

          <Paper
            variant="outlined"
            sx={{
              p: 2,
              mb: 3,
            }}
          >

            <Typography
              variant="h6"
              sx={{ mb: 0.5 }}
            >
              Payment Collection
            </Typography>


            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 3 }}
            >
              Enter the total amount collected during this shift.
              Individual customer transactions are not required.
            </Typography>


            <Grid container spacing={2}>

              {/* CASH */}

              <Grid item xs={12} sm={6} md={3}>

                <TextField
                  fullWidth
                  label="Cash Collected"
                  type="number"
                  value={cashCollected}
                  onChange={(e) =>
                    setCashCollected(
                      e.target.value
                    )
                  }
                  inputProps={{
                    min: 0,
                    step: '0.01',
                  }}
                  InputProps={{
                    startAdornment: (
                      <Typography
                        sx={{
                          mr: 1,
                          color: 'text.secondary',
                        }}
                      >
                        ₹
                      </Typography>
                    ),
                  }}
                />

              </Grid>


              {/* UPI */}

              <Grid item xs={12} sm={6} md={3}>

                <TextField
                  fullWidth
                  label="UPI Collected"
                  type="number"
                  value={upiCollected}
                  onChange={(e) =>
                    setUpiCollected(
                      e.target.value
                    )
                  }
                  inputProps={{
                    min: 0,
                    step: '0.01',
                  }}
                  InputProps={{
                    startAdornment: (
                      <Typography
                        sx={{
                          mr: 1,
                          color: 'text.secondary',
                        }}
                      >
                        ₹
                      </Typography>
                    ),
                  }}
                />

              </Grid>


              {/* CARD */}

              <Grid item xs={12} sm={6} md={3}>

                <TextField
                  fullWidth
                  label="Card Collected"
                  type="number"
                  value={cardCollected}
                  onChange={(e) =>
                    setCardCollected(
                      e.target.value
                    )
                  }
                  inputProps={{
                    min: 0,
                    step: '0.01',
                  }}
                  InputProps={{
                    startAdornment: (
                      <Typography
                        sx={{
                          mr: 1,
                          color: 'text.secondary',
                        }}
                      >
                        ₹
                      </Typography>
                    ),
                  }}
                />

              </Grid>


              {/* CREDIT */}

              <Grid item xs={12} sm={6} md={3}>

                <TextField
                  fullWidth
                  label="Credit"
                  type="number"
                  value={creditCollected}
                  onChange={(e) =>
                    setCreditCollected(
                      e.target.value
                    )
                  }
                  inputProps={{
                    min: 0,
                    step: '0.01',
                  }}
                  InputProps={{
                    startAdornment: (
                      <Typography
                        sx={{
                          mr: 1,
                          color: 'text.secondary',
                        }}
                      >
                        ₹
                      </Typography>
                    ),
                  }}
                />

              </Grid>

            </Grid>


            <Divider
              sx={{ my: 3 }}
            />


            {/* ==================================================
                PAYMENT SUMMARY
            ================================================== */}

            <Grid container spacing={2}>

              <Grid item xs={12} md={4}>

                <Box
                  sx={{
                    p: 2,
                    bgcolor: 'background.default',
                    borderRadius: 1,
                  }}
                >

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    Expected Sales Amount
                  </Typography>

                  <Typography
                    variant="h6"
                    fontWeight={600}
                  >
                    ₹ {formatMoney(
                      expectedSalesAmount
                    )}
                  </Typography>

                </Box>

              </Grid>


              <Grid item xs={12} md={4}>

                <Box
                  sx={{
                    p: 2,
                    bgcolor: 'background.default',
                    borderRadius: 1,
                  }}
                >

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    Total Collected
                  </Typography>

                  <Typography
                    variant="h6"
                    fontWeight={600}
                  >
                    ₹ {formatMoney(
                      totalCollected
                    )}
                  </Typography>

                </Box>

              </Grid>


              <Grid item xs={12} md={4}>

                <Box
                  sx={{
                    p: 2,
                    bgcolor:
                      differenceAmount === 0
                        ? 'success.lighter'
                        : 'warning.lighter',
                    borderRadius: 1,
                  }}
                >

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    Difference
                  </Typography>

                  <Typography
                    variant="h6"
                    fontWeight={600}
                  >
                    ₹ {formatMoney(
                      differenceAmount
                    )}
                  </Typography>

                </Box>

              </Grid>

            </Grid>

          </Paper>


          {/* ==================================================
              NOTES
          ================================================== */}

          <Paper
            variant="outlined"
            sx={{
              p: 2,
              mb: 3,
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
              label="Notes"
              value={notes}
              onChange={(e) =>
                setNotes(
                  e.target.value
                )
              }
              placeholder="Enter any shift closing notes..."
            />

          </Paper>


          {/* ==================================================
              ACTIONS
          ================================================== */}

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 2,
            }}
          >

            <Button
              variant="outlined"
              component={Link}
              to="/fuel/shift/list"
              disabled={saving}
            >
              Cancel
            </Button>


            <Button
              variant="contained"
              color="warning"
              startIcon={
                saving
                  ? <CircularProgress
                      size={20}
                      color="inherit"
                    />
                  : <SaveIcon />
              }
              onClick={handleCloseShift}
              disabled={saving}
            >
              {saving
                ? 'Closing Shift...'
                : 'Close Shift'}
            </Button>

          </Box>

        </CardContent>

      </Card>

    </>

  );

}