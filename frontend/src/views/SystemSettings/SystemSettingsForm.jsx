import React, { useState, useEffect } from "react";
import { Link } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardContent,
  TextField,
  MenuItem,
  Button,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';

const SystemSettingsForm = () => {
  const [settings, setSettings] = useState([]);
  const [formData, setFormData] = useState({
    tenantId: 1,
    settingKey: '',
    settingValue: '',
    settingType: 'STRING',
    description: '',
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = () => {
    fetch(`${PMS_BL_URL}/api/system-settings`)
      .then(res => res.json())
      .then(data => setSettings(data))
      .catch(err => console.error("Error fetching settings:", err));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSave = () => {
    fetch(`${PMS_BL_URL}/api/system-settings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    })
      .then(res => res.json())
      .then(data => {
        alert("Setting created successfully!");
        fetchSettings();
        handleReset();
      })
      .catch(err => {
        console.error("Error saving setting:", err);
        alert("Error creating setting");
      });
  };

  const handleReset = () => {
    setFormData({
      tenantId: 1,
      settingKey: '',
      settingValue: '',
      settingType: 'STRING',
      description: '',
    });
  };

  return (
    <>
      <Breadcrumb>
        <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          System Settings
        </MuiTypography>
      </Breadcrumb>

      <Card sx={{ mb: 3 }}>
        <CardHeader title="Add System Setting" />
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Setting Key"
                name="settingKey"
                value={formData.settingKey}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Setting Type"
                name="settingType"
                value={formData.settingType}
                onChange={handleChange}
              >
                <MenuItem value="STRING">String</MenuItem>
                <MenuItem value="NUMBER">Number</MenuItem>
                <MenuItem value="BOOLEAN">Boolean</MenuItem>
                <MenuItem value="JSON">JSON</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Setting Value"
                name="settingValue"
                value={formData.settingValue}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                name="description"
                multiline
                rows={2}
                value={formData.description}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} display="flex" justifyContent="space-between">
              <Button variant="contained" color="primary" onClick={handleSave}>
                Save
              </Button>
              <Button variant="outlined" color="secondary" onClick={handleReset}>
                Reset
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Existing Settings" />
        <CardContent>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Key</TableCell>
                  <TableCell>Value</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Updated At</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {settings.map((setting) => (
                  <TableRow key={setting.id}>
                    <TableCell>{setting.settingKey}</TableCell>
                    <TableCell>{setting.settingValue}</TableCell>
                    <TableCell>{setting.settingType}</TableCell>
                    <TableCell>{setting.description}</TableCell>
                    <TableCell>{new Date(setting.updatedAt).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </>
  );
};

export default SystemSettingsForm;
