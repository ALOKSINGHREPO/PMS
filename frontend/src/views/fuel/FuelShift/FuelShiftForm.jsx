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

export default function FuelShiftForm() {

  const { user, selectedBranch } = useAuth();
  const { showToast } = useToast();

  const navigate = useNavigate();
  const { id } = useParams();

  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);

  const [error, setError] = useState('');

  const [staffList, setStaffList] = useState([]);
  const [nozzles, setNozzles] = useState([]);

  const [mappingLoading, setMappingLoading] = useState(false);

  const [formData, setFormData] = useState({
    staffId: '',
    nozzleId: '',

    dispenserId: '',
    dispenserName: '',

    tankId: '',
    tankName: '',

    fuelTypeId: '',
    fuelTypeName: '',

    openingMeter: '',
    shiftStartTime: '',
    notes: '',

    status: 'OPEN',
  });

  // ============================================================
  // INITIAL LOAD
  // ============================================================

  useEffect(() => {

    if (!user?.tenantId || !selectedBranch?.id) {
      return;
    }

    fetchNozzles();

    fetchStaff();

    if (isEdit) {
      fetchShift();
    }

  }, [
    user?.tenantId,
    selectedBranch?.id,
    id
  ]);

  // ============================================================
  // FETCH STAFF
  // ============================================================

  const fetchStaff = async () => {

    try {

      const token = localStorage.getItem('token');

      const url =
        `${PMS_BL_URL}/api/staff` +
        `?tenantId=${user.tenantId}` +
        `&branchId=${selectedBranch.id}`;

      console.log('Fetching staff:', url);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {

        console.warn(
          'Staff API returned:',
          response.status
        );

        setStaffList([]);

        return;
      }

      const data = await response.json();

      setStaffList(
        Array.isArray(data)
          ? data
          : []
      );

    } catch (err) {

      console.error(
        'Error fetching staff:',
        err
      );

      setStaffList([]);

    }
  };

  // ============================================================
  // FETCH NOZZLES
  // ============================================================

  const fetchNozzles = async () => {

    try {

      const token = localStorage.getItem('token');

      const url =
        `${PMS_BL_URL}/api/nozzle` +
        `?tenantId=${user.tenantId}` +
        `&branchId=${selectedBranch.id}`;

      console.log(
        'Fetching nozzles:',
        url
      );

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {

        const errorText =
          await response.text();

        throw new Error(
          errorText ||
          'Failed to load nozzles'
        );
      }

      const data =
        await response.json();

      const list =
        Array.isArray(data)
          ? data
          : [];

      const activeNozzles =
        list.filter(
          item =>
            item.status === 'ACTIVE'
        );

      setNozzles(activeNozzles);

    } catch (err) {

      console.error(
        'Error fetching nozzles:',
        err
      );

      setNozzles([]);

      setError(
        'Failed to load nozzles'
      );

    }
  };

  // ============================================================
  // NOZZLE CHANGE
  // ============================================================

  const handleNozzleChange = async (event) => {

    const nozzleId =
      event.target.value;

    setFormData(prev => ({
      ...prev,

      nozzleId,

      dispenserId: '',
      dispenserName: '',

      tankId: '',
      tankName: '',

      fuelTypeId: '',
      fuelTypeName: '',
    }));

    setError('');

    if (!nozzleId) {
      return;
    }

    await fetchNozzleMapping(nozzleId);
  };

  // ============================================================
  // FETCH MAPPING
  // ============================================================

  const fetchNozzleMapping = async (nozzleId) => {

    try {

      setMappingLoading(true);
      setError('');

      const token =
        localStorage.getItem('token');

      const url =
        `${PMS_BL_URL}/api/dispenser-tank-mapping/nozzle/${nozzleId}`;

      console.log(
        'Fetching nozzle mapping:',
        url
      );

      const response =
        await fetch(url, {
          method: 'GET',
          headers: {
            Authorization:
              `Bearer ${token}`,

            'Content-Type':
              'application/json',
          },
        });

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
        'Mapping response:',
        data
      );

      if (
        !Array.isArray(data) ||
        data.length === 0
      ) {

        setError(
          'No dispenser/tank mapping found for this nozzle.'
        );

        return;
      }

      const mapping =
        data.find(
          item =>
            item.status === 'ACTIVE'
        ) || data[0];

      // --------------------------------------------------------
      // DISPENSER
      // --------------------------------------------------------

      const dispenserId =
        mapping.dispenserId ||
        mapping.dispenser?.id ||
        '';

      const dispenserName =
        mapping.dispenserName ||
        mapping.dispenser?.name ||
        mapping.dispenser?.dispenserName ||
        mapping.dispenser?.dispenserCode ||
        `Dispenser #${dispenserId}`;

      // --------------------------------------------------------
      // TANK
      // --------------------------------------------------------

      const tankId =
        mapping.tankId ||
        mapping.tank?.id ||
        '';

      const tankName =
        mapping.tankName ||
        mapping.tank?.tankName ||
        mapping.tank?.name ||
        `Tank #${tankId}`;

      // --------------------------------------------------------
      // FUEL TYPE
      // --------------------------------------------------------

      let fuelTypeId = '';
      let fuelTypeName = '';

      if (
        mapping.fuelType &&
        typeof mapping.fuelType === 'object'
      ) {

        fuelTypeId =
          mapping.fuelType.id || '';

        fuelTypeName =
          mapping.fuelType.name ||
          mapping.fuelType.code ||
          '';

      } else {

        fuelTypeId =
          mapping.fuelTypeId ||
          mapping.fuelType ||
          '';

        fuelTypeName =
          mapping.fuelTypeName ||
          '';
      }

      // --------------------------------------------------------
      // SET FORM
      // --------------------------------------------------------

      setFormData(prev => ({
        ...prev,

        nozzleId,

        dispenserId,
        dispenserName,

        tankId,
        tankName,

        fuelTypeId,
        fuelTypeName,
      }));

    } catch (err) {

      console.error(
        'Error fetching nozzle mapping:',
        err
      );

      setError(
        'Failed to load nozzle mapping.'
      );

    } finally {

      setMappingLoading(false);
    }
  };

  // ============================================================
  // FETCH SHIFT FOR EDIT
  // ============================================================

  const fetchShift = async () => {

    try {

      setFetchLoading(true);

      const token =
        localStorage.getItem('token');

      const url =
        `${PMS_BL_URL}/api/fuel-shift` +
        `/${user.tenantId}` +
        `/${selectedBranch.id}` +
        `/${id}`;

      console.log(
        'Fetching shift:',
        url
      );

      const response =
        await fetch(url, {
          method: 'GET',
          headers: {
            Authorization:
              `Bearer ${token}`,

            'Content-Type':
              'application/json',
          },
        });

      if (!response.ok) {

        const errorText =
          await response.text();

        throw new Error(
          errorText ||
          'Failed to fetch shift'
        );
      }

      const data =
        await response.json();

      setFormData({
        staffId:
          data.staffId || '',

        nozzleId:
          data.nozzleId || '',

        dispenserId:
          data.dispenserId || '',

        dispenserName:
          data.dispenserName || '',

        tankId:
          data.tankId || '',

        tankName:
          data.tankName || '',

        fuelTypeId:
          data.fuelTypeId || '',

        fuelTypeName:
          data.fuelTypeName || '',

        openingMeter:
          data.openingMeter || '',

        shiftStartTime:
          data.shiftStartTime
            ? data.shiftStartTime.substring(0, 16)
            : '',

        notes:
          data.notes || '',

        status:
          data.status || 'OPEN',
      });

    } catch (err) {

      console.error(
        'Error fetching shift:',
        err
      );

      setError(
        'Failed to load fuel shift.'
      );

    } finally {

      setFetchLoading(false);
    }
  };

  // ============================================================
  // HANDLE CHANGE
  // ============================================================

  const handleChange = (event) => {

    const {
      name,
      value
    } = event.target;

    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // ============================================================
  // SUBMIT
  // ============================================================

  const handleSubmit = async (event) => {

    event.preventDefault();

    setError('');

    if (!user?.tenantId) {

      setError(
        'Tenant information is not available.'
      );

      return;
    }

    if (!selectedBranch?.id) {

      setError(
        'Please select a branch.'
      );

      return;
    }

    if (!formData.staffId) {

      setError(
        'Please select the nozzle man.'
      );

      return;
    }

    if (!formData.nozzleId) {

      setError(
        'Please select a nozzle.'
      );

      return;
    }

    if (!formData.dispenserId) {

      setError(
        'No dispenser mapping found.'
      );

      return;
    }

    if (!formData.tankId) {

      setError(
        'No tank mapping found.'
      );

      return;
    }

    if (!formData.openingMeter) {

      setError(
        'Please enter opening meter reading.'
      );

      return;
    }

    const payload = {

      tenantId:
        Number(user.tenantId),

      branchId:
        Number(selectedBranch.id),

      staffId:
        Number(formData.staffId),

      nozzleId:
        Number(formData.nozzleId),

      dispenserId:
        Number(formData.dispenserId),

      tankId:
        Number(formData.tankId),

      fuelTypeId:
        formData.fuelTypeId
          ? Number(formData.fuelTypeId)
          : null,

      openingMeter:
        Number(formData.openingMeter),

      shiftStartTime:
        formData.shiftStartTime ||
        null,

      notes:
        formData.notes || '',

      status:
        'OPEN',
    };

    console.log(
      'Fuel shift payload:',
      payload
    );

    try {

      setLoading(true);

      const token =
        localStorage.getItem('token');

      const url = isEdit

        ? `${PMS_BL_URL}/api/fuel-shift` +
          `/${user.tenantId}` +
          `/${selectedBranch.id}` +
          `/${id}`

        : `${PMS_BL_URL}/api/fuel-shift`;

      const response =
        await fetch(url, {

          method:
            isEdit
              ? 'PUT'
              : 'POST',

          headers: {
            Authorization:
              `Bearer ${token}`,

            'Content-Type':
              'application/json',
          },

          body:
            JSON.stringify(payload),
        });

      if (!response.ok) {

        const errorText =
          await response.text();

        console.error(
          'Fuel Shift API Error:',
          response.status,
          errorText
        );

        throw new Error(
          errorText ||
          'Failed to save fuel shift'
        );
      }

      showToast(
        isEdit
          ? 'Fuel shift updated successfully'
          : 'Fuel shift started successfully',
        'success'
      );

      // IMPORTANT
      navigate(
        '/fuel/shift/list',
        {
          replace: true
        }
      );

    } catch (err) {

      console.error(
        'Error saving fuel shift:',
        err
      );

      setError(
        err.message ||
        'Failed to save fuel shift'
      );

      showToast(
        'Failed to save fuel shift',
        'error'
      );

    } finally {

      setLoading(false);
    }
  };

  // ============================================================
  // RESET
  // ============================================================

  const handleReset = () => {

    setFormData({
      staffId: '',
      nozzleId: '',

      dispenserId: '',
      dispenserName: '',

      tankId: '',
      tankName: '',

      fuelTypeId: '',
      fuelTypeName: '',

      openingMeter: '',
      shiftStartTime: '',
      notes: '',

      status: 'OPEN',
    });

    setError('');
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (fetchLoading) {

    return (
      <Box
        sx={{
          minHeight: 400,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // ============================================================
  // UI
  // ============================================================

  return (
    <>
      <Breadcrumb>

        <Typography
          component={Link}
          to="/"
          variant="subtitle2"
          className="link-breadcrumb"
        >
          Home
        </Typography>

        <Typography
          component={Link}
          to="/fuel/fuel-shifts"
          variant="subtitle2"
          className="link-breadcrumb"
        >
          Fuel Shifts
        </Typography>

        <Typography
          variant="subtitle2"
          color="primary"
          className="link-breadcrumb"
        >
          {isEdit
            ? 'Edit Shift'
            : 'Start Shift'}
        </Typography>

      </Breadcrumb>

      <Card>

        <CardHeader
          title={
            isEdit
              ? 'Edit Fuel Shift'
              : 'Start Fuel Shift'
          }
        />

        <CardContent>

          {error && (
            <Alert
              severity="error"
              sx={{ mb: 3 }}
            >
              {error}
            </Alert>
          )}

          {!selectedBranch?.id && (
            <Alert
              severity="warning"
              sx={{ mb: 3 }}
            >
              Please select a branch before starting a shift.
            </Alert>
          )}

          <form onSubmit={handleSubmit}>

            {/* BRANCH */}

            <Box
              sx={{
                mb: 3,
                p: 2,
                backgroundColor: '#f5f7fa',
                borderRadius: 1,
                border: '1px solid #ddd',
              }}
            >

              <Typography
                variant="caption"
                color="text.secondary"
              >
                Selected Branch
              </Typography>

              <Typography
                variant="h6"
                color="primary"
              >
                {selectedBranch?.branchName ||
                  selectedBranch?.name ||
                  'No branch selected'}
              </Typography>

            </Box>

            <Typography
              variant="h6"
              sx={{ mb: 2 }}
            >
              Shift Information
            </Typography>

            <Grid
              container
              spacing={3}
            >

              {/* STAFF */}

              <Grid
                item
                xs={12}
                md={6}
              >

                <FormControl
                  fullWidth
                  required
                >

                  <InputLabel>
                    Nozzle Man
                  </InputLabel>

                  <Select
                    name="staffId"
                    value={formData.staffId}
                    label="Nozzle Man"
                    onChange={handleChange}
                  >

                    <MenuItem value="">
                      Select Nozzle Man
                    </MenuItem>

                    {staffList.map(staff => (

                      <MenuItem
                        key={staff.id}
                        value={staff.id}
                      >
                        {staff.name ||
                          staff.staffName ||
                          staff.employeeName ||
                          `Staff #${staff.id}`}
                      </MenuItem>

                    ))}

                  </Select>

                </FormControl>

              </Grid>

              {/* NOZZLE */}

              <Grid
                item
                xs={12}
                md={6}
              >

                <FormControl
                  fullWidth
                  required
                >

                  <InputLabel>
                    Nozzle
                  </InputLabel>

                  <Select
                    name="nozzleId"
                    value={formData.nozzleId}
                    label="Nozzle"
                    onChange={handleNozzleChange}
                  >

                    <MenuItem value="">
                      Select Nozzle
                    </MenuItem>

                    {nozzles.map(nozzle => (

                      <MenuItem
                        key={nozzle.id}
                        value={nozzle.id}
                      >

                        {nozzle.nozzleNumber}
                        {' - '}
                        {nozzle.nozzleName}

                      </MenuItem>

                    ))}

                  </Select>

                </FormControl>

              </Grid>

              {/* MAPPING */}

              <Grid
                item
                xs={12}
              >

                <Box
                  sx={{
                    p: 2,
                    backgroundColor: '#f5f7fa',
                    borderRadius: 1,
                    border: '1px solid #ddd',
                  }}
                >

                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    sx={{ mb: 2 }}
                  >
                    Nozzle Mapping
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
                        label="Dispenser"
                        value={
                          mappingLoading
                            ? 'Loading...'
                            : formData.dispenserName
                        }
                        disabled
                      />

                    </Grid>

                    <Grid
                      item
                      xs={12}
                      md={4}
                    >

                      <TextField
                        fullWidth
                        label="Tank"
                        value={
                          mappingLoading
                            ? 'Loading...'
                            : formData.tankName
                        }
                        disabled
                      />

                    </Grid>

                    <Grid
                      item
                      xs={12}
                      md={4}
                    >

                      <TextField
                        fullWidth
                        label="Fuel Type"
                        value={
                          mappingLoading
                            ? 'Loading...'
                            : formData.fuelTypeName
                        }
                        disabled
                      />

                    </Grid>

                  </Grid>

                  <Typography
                    variant="caption"
                    sx={{
                      display: 'block',
                      mt: 2,
                    }}
                  >
                    Dispenser, tank and fuel type are
                    automatically populated from the selected
                    nozzle mapping.
                  </Typography>

                </Box>

              </Grid>

              {/* OPENING METER */}

              <Grid
                item
                xs={12}
                md={6}
              >

                <TextField
                  fullWidth
                  required
                  type="number"
                  label="Opening Meter Reading"
                  name="openingMeter"
                  value={formData.openingMeter}
                  onChange={handleChange}
                  inputProps={{
                    min: 0,
                    step: '0.01',
                  }}
                />

              </Grid>

              {/* START TIME */}

              <Grid
                item
                xs={12}
                md={6}
              >

                <TextField
                  fullWidth
                  type="datetime-local"
                  label="Shift Start Time"
                  name="shiftStartTime"
                  value={formData.shiftStartTime}
                  onChange={handleChange}
                  InputLabelProps={{
                    shrink: true,
                  }}
                />

              </Grid>

              {/* NOTES */}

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
                />

              </Grid>

              {/* BUTTONS */}

              <Grid
                item
                xs={12}
              >

                <Box
                  sx={{
                    display: 'flex',
                    gap: 2,
                    mt: 1,
                  }}
                >

                  <Button
                    type="submit"
                    variant="contained"
                    disabled={
                      loading ||
                      mappingLoading ||
                      !selectedBranch?.id ||
                      !formData.staffId ||
                      !formData.nozzleId ||
                      !formData.tankId ||
                      !formData.dispenserId ||
                      !formData.openingMeter
                    }
                  >

                    {loading ? (
                      <CircularProgress
                        size={22}
                        color="inherit"
                      />
                    ) : (
                      isEdit
                        ? 'UPDATE SHIFT'
                        : 'START SHIFT'
                    )}

                  </Button>

                  <Button
                    type="button"
                    variant="outlined"
                    onClick={handleReset}
                    disabled={loading}
                  >
                    RESET
                  </Button>

                  <Button
                    type="button"
                    variant="outlined"
                    onClick={() =>
                      navigate('/fuel/fuel-shifts')
                    }
                    disabled={loading}
                  >
                    CANCEL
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