import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import { PMS_BL_URL } from 'Constant';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { useToast } from '../../../contexts/ToastContext.jsx';
import Breadcrumb from 'component/Breadcrumb';


export default function DispenserReconciliationForm({
  onSuccess,
  onCancel,
  editData = null,
}) {

  // ============================================================
  // AUTH / BRANCH
  // ============================================================

  const { user, selectedBranch } = useAuth();

  const navigate = useNavigate();

  const { showToast } = useToast();


  // ============================================================
  // TENANT / BRANCH
  // IMPORTANT:
  // Same source as FuelDispenserForm
  // ============================================================

  const tenantId = user?.tenantId || '';

  const branchId = selectedBranch?.id || '';


  // ============================================================
  // STATE
  // ============================================================

  const [mappings, setMappings] = useState([]);

  const [loadingMappings, setLoadingMappings] = useState(false);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState(null);


  // ============================================================
  // FORM DATA
  // ============================================================

  const [formData, setFormData] = useState({

    reconciliationDate:
      editData?.reconciliationDate ||
      new Date().toISOString().split('T')[0],

    dispenserId:
      editData?.dispenserId != null
        ? String(editData.dispenserId)
        : '',

    nozzleId:
      editData?.nozzleId != null
        ? String(editData.nozzleId)
        : '',

    fuelType:
      editData?.fuelType || '',

    tankId:
      editData?.tankId != null
        ? String(editData.tankId)
        : '',

    tankName:
      editData?.tankName || '',

    tankNumber:
      editData?.tankNumber || '',

    tankCapacity:
      editData?.tankCapacity ?? '',

    dispenserLocation:
      editData?.dispenserLocation ||
      editData?.location ||
      '',

    nozzleName:
      editData?.nozzleName || '',

    nozzleNumber:
      editData?.nozzleNumber || '',

    openingMeter:
      editData?.openingMeter ?? '',

    closingMeter:
      editData?.closingMeter ?? '',

    dispenserLitres:
      editData?.dispenserLitres ?? '',

    expectedSalesAmount:
      editData?.expectedSalesAmount ?? '',

    cashCollected:
      editData?.cashCollected ?? '',

    upiCollected:
      editData?.upiCollected ?? '',

    cardCollected:
      editData?.cardCollected ?? '',

    creditCollected:
      editData?.creditCollected ?? '',

    totalCollected:
      editData?.totalCollected ?? '',

    differenceAmount:
      editData?.differenceAmount ?? '',

    status:
      editData?.status || 'RECONCILED',

    notes:
      editData?.notes || '',
  });


  // ============================================================
  // LOAD MAPPING
  //
  // GET:
  // /api/dispenser-tank-mapping?tenantId=8&branchId=8
  // ============================================================

  useEffect(() => {

    console.log(
      'RECONCILIATION AUTH VALUES:',
      {
        tenantId,
        branchId,
        user,
        selectedBranch,
      }
    );

    if (!tenantId || !branchId) {

      console.warn(
        'MAPPING API NOT CALLED: tenantId or branchId missing',
        {
          tenantId,
          branchId,
        }
      );

      setMappings([]);

      return;
    }


    const loadMappings = async () => {

      try {

        setLoadingMappings(true);

        setError(null);


        const token =
          localStorage.getItem('token');


        const url =
          `${PMS_BL_URL}/api/dispenser-tank-mapping`;


        console.log(
          'CALLING MAPPING API:',
          `${url}?tenantId=${tenantId}&branchId=${branchId}`
        );


        const response =
          await fetch(
            `${url}?tenantId=${encodeURIComponent(tenantId)}&branchId=${encodeURIComponent(branchId)}`,
            {
              method: 'GET',

              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
            }
          );


        console.log(
          'MAPPING API STATUS:',
          response.status
        );


        if (!response.ok) {

          const errorText =
            await response.text();

          throw new Error(
            `Failed to load dispenser mappings: ${errorText}`
          );
        }


        const data =
          await response.json();


        console.log(
          'DISPENSER-TANK-MAPPING API RESPONSE:',
          data
        );


        if (!Array.isArray(data)) {

          console.error(
            'Expected mapping array but received:',
            data
          );

          setMappings([]);

          return;
        }


        // ======================================================
        // Normalize mapping data
        // ======================================================

        const normalized =
          data
            .filter(
              item =>
                String(item.tenantId) ===
                  String(tenantId) &&
                String(item.branchId) ===
                  String(branchId) &&
                String(item.status || 'ACTIVE')
                  .toUpperCase() === 'ACTIVE'
            )
            .map(item => ({

              ...item,

              id:
                item.id != null
                  ? String(item.id)
                  : '',

              tenantId:
                item.tenantId != null
                  ? String(item.tenantId)
                  : '',

              branchId:
                item.branchId != null
                  ? String(item.branchId)
                  : '',

              dispenserId:
                item.dispenserId != null
                  ? String(item.dispenserId)
                  : '',

              nozzleId:
                item.nozzleId != null
                  ? String(item.nozzleId)
                  : '',

              tankId:
                item.tankId != null
                  ? String(item.tankId)
                  : '',

              dispenserName:
                item.dispenserName || '',

              nozzleName:
                item.nozzleName || '',

              nozzleNumber:
                item.nozzleNumber || '',

              fuelType:
                item.fuelType || '',

              tankName:
                item.tankName || '',

              tankNumber:
                item.tankNumber || '',

              tankCapacity:
                item.tankCapacity ?? '',

              location:
                item.location || '',

            }));


        console.log(
          'NORMALIZED MAPPINGS:',
          normalized
        );


        setMappings(normalized);


      } catch (err) {

        console.error(
          'FAILED TO LOAD DISPENSER-TANK MAPPINGS:',
          err
        );

        setMappings([]);

        setError(
          err.message ||
          'Failed to load dispenser mappings.'
        );

      } finally {

        setLoadingMappings(false);

      }

    };


    loadMappings();

  }, [tenantId, branchId, user, selectedBranch]);


  // ============================================================
  // UNIQUE DISPENSERS
  //
  // Mapping:
  //
  // DISP-001 / Bay-1
  // DISP-002 / Bay-2
  // DISP-003 / Bay-3
  // ============================================================

  const dispensers = useMemo(() => {

    const unique =
      new Map();


    mappings.forEach(mapping => {

      if (!mapping.dispenserId) {
        return;
      }


      if (!unique.has(mapping.dispenserId)) {

        unique.set(
          mapping.dispenserId,
          {
            id: mapping.dispenserId,

            name:
              mapping.dispenserName ||
              `Dispenser ${mapping.dispenserId}`,

            location:
              mapping.location || '',
          }
        );

      }

    });


    return Array.from(unique.values());

  }, [mappings]);


  // ============================================================
  // NOZZLES FOR SELECTED DISPENSER
  // ============================================================

  const dispenserNozzles = useMemo(() => {

    if (!formData.dispenserId) {
      return [];
    }


    return mappings.filter(
      mapping =>
        String(mapping.dispenserId) ===
        String(formData.dispenserId)
    );

  }, [
    mappings,
    formData.dispenserId,
  ]);


  // ============================================================
  // SELECTED MAPPING
  //
  // This is the important part.
  //
  // Once dispenser + nozzle selected,
  // find exact mapping row.
  // ============================================================

  const selectedMapping = useMemo(() => {

    if (
      !formData.dispenserId ||
      !formData.nozzleId
    ) {
      return null;
    }


    return (
      mappings.find(
        mapping =>
          String(mapping.dispenserId) ===
            String(formData.dispenserId) &&
          String(mapping.nozzleId) ===
            String(formData.nozzleId)
      ) || null
    );

  }, [
    mappings,
    formData.dispenserId,
    formData.nozzleId,
  ]);


  // ============================================================
  // UPDATE DERIVED FIELDS
  //
  // Fuel Type
  // Tank
  // Tank Capacity
  // Nozzle
  // Location
  // ============================================================

  useEffect(() => {

    if (!selectedMapping) {

      setFormData(prev => ({

        ...prev,

        fuelType: '',
        tankId: '',
        tankName: '',
        tankNumber: '',
        tankCapacity: '',
        dispenserLocation: '',
        nozzleName: '',
        nozzleNumber: '',

      }));

      return;
    }


    setFormData(prev => ({

      ...prev,

      fuelType:
        selectedMapping.fuelType || '',

      tankId:
        selectedMapping.tankId || '',

      tankName:
        selectedMapping.tankName || '',

      tankNumber:
        selectedMapping.tankNumber || '',

      tankCapacity:
        selectedMapping.tankCapacity ?? '',

      dispenserLocation:
        selectedMapping.location || '',

      nozzleName:
        selectedMapping.nozzleName || '',

      nozzleNumber:
        selectedMapping.nozzleNumber || '',

    }));

  }, [selectedMapping]);


  // ============================================================
  // GENERAL CHANGE
  // ============================================================

  const handleChange = (event) => {

    const {
      name,
      value,
    } = event.target;


    setFormData(prev => ({

      ...prev,

      [name]: value,

    }));

  };


  // ============================================================
  // DISPENSER CHANGE
  // ============================================================

  const handleDispenserChange = (event) => {

    const dispenserId =
      String(event.target.value);


    console.log(
      'SELECTED DISPENSER:',
      dispenserId
    );


    setFormData(prev => ({

      ...prev,

      dispenserId,

      nozzleId: '',

      fuelType: '',
      tankId: '',
      tankName: '',
      tankNumber: '',
      tankCapacity: '',
      dispenserLocation: '',
      nozzleName: '',
      nozzleNumber: '',

    }));

  };


  // ============================================================
  // NOZZLE CHANGE
  // ============================================================

  const handleNozzleChange = (event) => {

    const nozzleId =
      String(event.target.value);


    console.log(
      'SELECTED NOZZLE:',
      nozzleId
    );


    const mapping =
      mappings.find(
        item =>
          String(item.dispenserId) ===
            String(formData.dispenserId) &&
          String(item.nozzleId) ===
            String(nozzleId)
      );


    console.log(
      'SELECTED MAPPING:',
      mapping
    );


    setFormData(prev => ({

      ...prev,

      nozzleId,

    }));

  };


  // ============================================================
  // CALCULATE DISPENSER LITRES
  // ============================================================

  useEffect(() => {

    const opening =
      parseFloat(
        formData.openingMeter
      );


    const closing =
      parseFloat(
        formData.closingMeter
      );


    if (
      !isNaN(opening) &&
      !isNaN(closing) &&
      closing >= opening
    ) {

      const litres =
        closing - opening;


      setFormData(prev => ({

        ...prev,

        dispenserLitres:
          litres.toFixed(2),

      }));

    } else if (
      formData.openingMeter === '' ||
      formData.closingMeter === ''
    ) {

      setFormData(prev => ({

        ...prev,

        dispenserLitres: '',

      }));

    }

  }, [
    formData.openingMeter,
    formData.closingMeter,
  ]);


  // ============================================================
  // TOTAL COLLECTION
  // ============================================================

  useEffect(() => {

    const cash =
      parseFloat(
        formData.cashCollected
      ) || 0;


    const upi =
      parseFloat(
        formData.upiCollected
      ) || 0;


    const card =
      parseFloat(
        formData.cardCollected
      ) || 0;


    const credit =
      parseFloat(
        formData.creditCollected
      ) || 0;


    const total =
      cash +
      upi +
      card +
      credit;


    setFormData(prev => ({

      ...prev,

      totalCollected:
        total.toFixed(2),

    }));

  }, [
    formData.cashCollected,
    formData.upiCollected,
    formData.cardCollected,
    formData.creditCollected,
  ]);


  // ============================================================
  // DIFFERENCE
  // ============================================================

  useEffect(() => {

    const expected =
      parseFloat(
        formData.expectedSalesAmount
      ) || 0;


    const total =
      parseFloat(
        formData.totalCollected
      ) || 0;


    const difference =
      total - expected;


    setFormData(prev => ({

      ...prev,

      differenceAmount:
        difference.toFixed(2),

    }));

  }, [
    formData.expectedSalesAmount,
    formData.totalCollected,
  ]);


  // ============================================================
  // VALIDATION
  // ============================================================

  const validate = () => {

    if (!tenantId) {

      setError(
        'Tenant is not available.'
      );

      return false;

    }


    if (!branchId) {

      setError(
        'Please select a branch from the branch dropdown.'
      );

      return false;

    }


    if (!formData.reconciliationDate) {

      setError(
        'Please select reconciliation date.'
      );

      return false;

    }


    if (!formData.dispenserId) {

      setError(
        'Please select dispenser.'
      );

      return false;

    }


    if (!formData.nozzleId) {

      setError(
        'Please select nozzle.'
      );

      return false;

    }


    if (!selectedMapping) {

      setError(
        'Selected dispenser and nozzle are not mapped.'
      );

      return false;

    }


    if (formData.openingMeter === '') {

      setError(
        'Please enter opening meter.'
      );

      return false;

    }


    if (formData.closingMeter === '') {

      setError(
        'Please enter closing meter.'
      );

      return false;

    }


    if (
      Number(formData.closingMeter) <
      Number(formData.openingMeter)
    ) {

      setError(
        'Closing meter cannot be less than opening meter.'
      );

      return false;

    }


    return true;

  };


  // ============================================================
  // SUBMIT
  // ============================================================

  const handleSubmit = async (event) => {

    event.preventDefault();

    setError(null);


    if (!validate()) {
      return;
    }


    try {

      setSaving(true);


      const token =
        localStorage.getItem('token');


      // ========================================================
      // PAYLOAD
      // ========================================================

      const payload = {

        reconciliationDate:
          formData.reconciliationDate,

        tenantId:
          Number(tenantId),

        branchId:
          Number(branchId),

        dispenserId:
          Number(formData.dispenserId),

        nozzleId:
          Number(formData.nozzleId),

        // Mapping-derived values
        fuelType:
          formData.fuelType || null,

        tankId:
          formData.tankId
            ? Number(formData.tankId)
            : null,

        tankName:
          formData.tankName || null,

        tankNumber:
          formData.tankNumber || null,

        tankCapacity:
          formData.tankCapacity !== ''
            ? Number(formData.tankCapacity)
            : null,

        openingMeter:
          Number(formData.openingMeter),

        closingMeter:
          Number(formData.closingMeter),

        dispenserLitres:
          Number(
            formData.dispenserLitres || 0
          ),

        expectedSalesAmount:
          Number(
            formData.expectedSalesAmount || 0
          ),

        cashCollected:
          Number(
            formData.cashCollected || 0
          ),

        upiCollected:
          Number(
            formData.upiCollected || 0
          ),

        cardCollected:
          Number(
            formData.cardCollected || 0
          ),

        creditCollected:
          Number(
            formData.creditCollected || 0
          ),

        totalCollected:
          Number(
            formData.totalCollected || 0
          ),

        differenceAmount:
          Number(
            formData.differenceAmount || 0
          ),

        status:
          formData.status,

        notes:
          formData.notes || null,

      };


      console.log(
        'RECONCILIATION PAYLOAD:',
        payload
      );


      // ========================================================
      // URL
      // ========================================================

      let url;

      let method;


      if (editData?.id) {

        url =
          `${PMS_BL_URL}/api/dispenser-reconciliation/${tenantId}/${branchId}/${editData.id}`;

        method = 'PUT';

      } else {

        url =
          `${PMS_BL_URL}/api/dispenser-reconciliation`;

        method = 'POST';

      }


      console.log(
        'RECONCILIATION SAVE URL:',
        url
      );


      // ========================================================
      // SAVE
      // ========================================================

      const response =
        await fetch(
          url,
          {
            method,

            headers: {

              'Authorization':
                `Bearer ${token}`,

              'Content-Type':
                'application/json',

            },

            body:
              JSON.stringify(payload),

          }
        );


      if (!response.ok) {

        const errorText =
          await response.text();


        throw new Error(
          `Failed to save reconciliation: ${errorText}`
        );

      }


      const responseData =
        await response.json();


      console.log(
        'RECONCILIATION SAVED:',
        responseData
      );


      showToast(
        editData?.id
          ? 'Reconciliation updated successfully!'
          : 'Reconciliation created successfully!',
        'success'
      );


      if (onSuccess) {

        onSuccess(responseData);

      } else {

        navigate(
          '/fuel/reconciliation/dispenser'
        );

      }


    } catch (err) {

      console.error(
        'SAVE RECONCILIATION ERROR:',
        err
      );


      setError(
        err.message ||
        'Failed to save dispenser reconciliation.'
      );


      showToast(
        'Failed to save dispenser reconciliation.',
        'error'
      );

    } finally {

      setSaving(false);

    }

  };


  // ============================================================
  // RENDER
  // ============================================================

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
          to="/fuel/dispenser-reconciliation"
          variant="subtitle2"
          color="inherit"
          className="link-breadcrumb"
        >
          Dispenser Reconciliation
        </Typography>


        <Typography
          variant="subtitle2"
          color="primary"
          className="link-breadcrumb"
        >
          {editData?.id
            ? 'Edit Reconciliation'
            : 'Add Reconciliation'}
        </Typography>

      </Breadcrumb>

      <Button
        component={Link}
        to="/fuel/dispenser-reconciliation"
        variant="outlined"
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2 }}
      >
        Back
      </Button>

      {/* ======================================================
          CARD
      ====================================================== */}

      <Card>

        <CardContent>

          <Typography
            variant="h5"
            sx={{
              mb: 3,
              fontWeight: 600,
            }}
          >
            {editData?.id
              ? 'Edit Dispenser Reconciliation'
              : 'Dispenser Reconciliation'}
          </Typography>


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
              bgcolor: 'background.default',
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'divider',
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


            <Typography
              variant="caption"
              color="text.secondary"
            >
              Tenant ID: {tenantId || '-'} |
              Branch ID: {branchId || '-'}
            </Typography>

          </Box>


          <form onSubmit={handleSubmit}>


            {/* =================================================
                RECONCILIATION DETAILS
            ================================================= */}

            <Typography
              variant="h6"
              sx={{ mb: 2 }}
            >
              Reconciliation Details
            </Typography>


            <Grid
              container
              spacing={2}
            >


              {/* DATE */}

              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  fullWidth
                  label="Date"
                  name="reconciliationDate"
                  type="date"
                  value={
                    formData.reconciliationDate
                  }
                  onChange={handleChange}
                  InputLabelProps={{
                    shrink: true,
                  }}
                />

              </Grid>


              {/* =================================================
                  DISPENSER
              ================================================= */}

              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  select
                  fullWidth
                  label="Dispenser"
                  value={
                    formData.dispenserId
                  }
                  onChange={
                    handleDispenserChange
                  }
                  disabled={
                    loadingMappings ||
                    !branchId
                  }
                  helperText={
                    loadingMappings
                      ? 'Loading dispensers...'
                      : !branchId
                      ? 'Please select a branch'
                      : dispensers.length === 0
                      ? 'No mapped dispensers found'
                      : `${dispensers.length} dispenser(s) available`
                  }
                >

                  <MenuItem value="">
                    {loadingMappings
                      ? 'Loading dispensers...'
                      : 'Select dispenser'}
                  </MenuItem>


                  {dispensers.map(
                    dispenser => (

                      <MenuItem
                        key={
                          dispenser.id
                        }
                        value={
                          dispenser.id
                        }
                      >

                        {dispenser.name}

                      </MenuItem>

                    )
                  )}

                </TextField>

              </Grid>


              {/* =================================================
                  NOZZLE
              ================================================= */}

              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  select
                  fullWidth
                  label="Nozzle"
                  value={
                    formData.nozzleId
                  }
                  onChange={
                    handleNozzleChange
                  }
                  disabled={
                    !formData.dispenserId ||
                    loadingMappings
                  }
                  helperText={
                    !formData.dispenserId
                      ? 'Select dispenser first'
                      : dispenserNozzles.length === 0
                      ? 'No nozzle mapped to this dispenser'
                      : 'Select mapped nozzle'
                  }
                >

                  <MenuItem value="">
                    {!formData.dispenserId
                      ? 'Select dispenser first'
                      : dispenserNozzles.length === 0
                      ? 'No nozzle mapped'
                      : 'Select nozzle'}
                  </MenuItem>


                  {dispenserNozzles.map(
                    mapping => (

                      <MenuItem
                        key={
                          `${mapping.dispenserId}-${mapping.nozzleId}-${mapping.id}`
                        }
                        value={
                          mapping.nozzleId
                        }
                      >

                        {mapping.nozzleName ||
                          mapping.nozzleNumber ||
                          `Nozzle ${mapping.nozzleId}`}

                        {mapping.nozzleNumber &&
                          mapping.nozzleName &&
                          ` (${mapping.nozzleNumber})`}

                      </MenuItem>

                    )
                  )}

                </TextField>

              </Grid>


              {/* =================================================
                  FUEL TYPE
              ================================================= */}

              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  fullWidth
                  label="Fuel Type"
                  value={
                    formData.fuelType
                  }
                  disabled
                  helperText="From dispenser-tank-nozzle mapping"
                />

              </Grid>


              {/* =================================================
                  NOZZLE NAME
              ================================================= */}

              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  fullWidth
                  label="Nozzle Name"
                  value={
                    formData.nozzleName
                  }
                  disabled
                />

              </Grid>


              {/* =================================================
                  NOZZLE NUMBER
              ================================================= */}

              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  fullWidth
                  label="Nozzle Number"
                  value={
                    formData.nozzleNumber
                  }
                  disabled
                />

              </Grid>


              {/* =================================================
                  TANK
              ================================================= */}

              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  fullWidth
                  label="Tank"
                  value={
                    formData.tankName ||
                    formData.tankNumber ||
                    ''
                  }
                  disabled
                />

              </Grid>


              {/* =================================================
                  TANK NUMBER
              ================================================= */}

              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  fullWidth
                  label="Tank Number"
                  value={
                    formData.tankNumber
                  }
                  disabled
                />

              </Grid>


              {/* =================================================
                  TANK CAPACITY
              ================================================= */}

              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  fullWidth
                  label="Tank Capacity (L)"
                  value={
                    formData.tankCapacity
                  }
                  disabled
                />

              </Grid>


              {/* =================================================
                  DISPENSER LOCATION
              ================================================= */}

              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  fullWidth
                  label="Dispenser Location"
                  value={
                    formData.dispenserLocation
                  }
                  disabled
                />

              </Grid>


            </Grid>


            <Divider sx={{ my: 4 }} />


            {/* =================================================
                METER READING
            ================================================= */}

            <Typography
              variant="h6"
              sx={{ mb: 2 }}
            >
              Meter Reading
            </Typography>


            <Grid
              container
              spacing={2}
            >


              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  fullWidth
                  required
                  label="Opening Meter"
                  name="openingMeter"
                  type="number"
                  value={
                    formData.openingMeter
                  }
                  onChange={handleChange}
                  inputProps={{
                    step: '0.01',
                    min: 0,
                  }}
                />

              </Grid>


              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  fullWidth
                  required
                  label="Closing Meter"
                  name="closingMeter"
                  type="number"
                  value={
                    formData.closingMeter
                  }
                  onChange={handleChange}
                  inputProps={{
                    step: '0.01',
                    min: 0,
                  }}
                />

              </Grid>


              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  fullWidth
                  label="Dispenser Litres"
                  value={
                    formData.dispenserLitres
                  }
                  disabled
                  helperText="Closing Meter − Opening Meter"
                />

              </Grid>


            </Grid>


            <Divider sx={{ my: 4 }} />


            {/* =================================================
                SALES
            ================================================= */}

            <Typography
              variant="h6"
              sx={{ mb: 2 }}
            >
              Sales
            </Typography>


            <Grid
              container
              spacing={2}
            >

              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  fullWidth
                  label="Expected Sales Amount"
                  name="expectedSalesAmount"
                  type="number"
                  value={
                    formData.expectedSalesAmount
                  }
                  onChange={handleChange}
                  inputProps={{
                    step: '0.01',
                    min: 0,
                  }}
                />

              </Grid>

            </Grid>


            <Divider sx={{ my: 4 }} />


            {/* =================================================
                COLLECTION
            ================================================= */}

            <Typography
              variant="h6"
              sx={{ mb: 2 }}
            >
              Collection
            </Typography>


            <Grid
              container
              spacing={2}
            >


              <Grid
                item
                xs={12}
                md={3}
              >

                <TextField
                  fullWidth
                  label="Cash"
                  name="cashCollected"
                  type="number"
                  value={
                    formData.cashCollected
                  }
                  onChange={handleChange}
                  inputProps={{
                    step: '0.01',
                    min: 0,
                  }}
                />

              </Grid>


              <Grid
                item
                xs={12}
                md={3}
              >

                <TextField
                  fullWidth
                  label="UPI"
                  name="upiCollected"
                  type="number"
                  value={
                    formData.upiCollected
                  }
                  onChange={handleChange}
                  inputProps={{
                    step: '0.01',
                    min: 0,
                  }}
                />

              </Grid>


              <Grid
                item
                xs={12}
                md={3}
              >

                <TextField
                  fullWidth
                  label="Card"
                  name="cardCollected"
                  type="number"
                  value={
                    formData.cardCollected
                  }
                  onChange={handleChange}
                  inputProps={{
                    step: '0.01',
                    min: 0,
                  }}
                />

              </Grid>


              <Grid
                item
                xs={12}
                md={3}
              >

                <TextField
                  fullWidth
                  label="Credit"
                  name="creditCollected"
                  type="number"
                  value={
                    formData.creditCollected
                  }
                  onChange={handleChange}
                  inputProps={{
                    step: '0.01',
                    min: 0,
                  }}
                />

              </Grid>


              {/* TOTAL */}

              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  fullWidth
                  label="Total Collected"
                  value={
                    formData.totalCollected
                  }
                  disabled
                />

              </Grid>


              {/* DIFFERENCE */}

              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  fullWidth
                  label="Difference"
                  value={
                    formData.differenceAmount
                  }
                  disabled
                  helperText="Total Collected − Expected Sales"
                />

              </Grid>


              {/* STATUS */}

              <Grid
                item
                xs={12}
                md={4}
              >

                <TextField
                  select
                  fullWidth
                  label="Status"
                  name="status"
                  value={
                    formData.status
                  }
                  onChange={handleChange}
                >

                  <MenuItem value="RECONCILED">
                    RECONCILED
                  </MenuItem>

                  <MenuItem value="VARIANCE">
                    VARIANCE
                  </MenuItem>

                </TextField>

              </Grid>


            </Grid>


            <Divider sx={{ my: 4 }} />


            {/* =================================================
                NOTES
            ================================================= */}

            <Typography
              variant="h6"
              sx={{ mb: 2 }}
            >
              Notes
            </Typography>


            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Notes"
              name="notes"
              value={
                formData.notes
              }
              onChange={handleChange}
            />


            {/* =================================================
                BUTTONS
            ================================================= */}

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 2,
                mt: 4,
              }}
            >

              <Button
                variant="outlined"
                onClick={
                  onCancel ||
                  (() =>
                    navigate(
                      '/fuel/dispenser-reconciliation'
                    ))
                }
                disabled={saving}
              >
                Cancel
              </Button>


              <Button
                type="submit"
                variant="contained"
                disabled={
                  saving ||
                  loadingMappings ||
                  !tenantId ||
                  !branchId
                }
              >

                {saving ? (

                  <>

                    <CircularProgress
                      size={20}
                      sx={{ mr: 1 }}
                    />

                    Saving...

                  </>

                ) : editData?.id ? (

                  'Update Reconciliation'

                ) : (

                  'Save Reconciliation'

                )}

              </Button>

            </Box>


          </form>

        </CardContent>

      </Card>

    </>

  );

}