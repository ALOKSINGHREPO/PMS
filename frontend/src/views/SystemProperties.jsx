import React, { useState } from 'react';
import { useSystemProperties } from '../contexts/SystemPropertiesContext';

// Material-UI imports
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
  Divider,
  Chip,
  Switch,
  FormControlLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  ExpandMore,
  Save,
  Refresh,
  Settings,
  Security,
  Palette,
  Business,
  Notifications
} from '@mui/icons-material';

const SystemProperties = () => {
  const { 
    properties, 
    loading, 
    error, 
    updateProperty, 
    updateProperties,
    getSecurityProperties,
    getUIProperties,
    getAppProperties,
    getBusinessProperties,
    loadSystemProperties
  } = useSystemProperties();

  const [isEditing, setIsEditing] = useState(false);
  const [tempProperties, setTempProperties] = useState({});
  const [saveStatus, setSaveStatus] = useState('');

  const securityProps = getSecurityProperties();
  const uiProps = getUIProperties();
  const appProps = getAppProperties();
  const businessProps = getBusinessProperties();

  const handleEdit = () => {
    setIsEditing(true);
    setTempProperties({ ...properties });
    setSaveStatus('');
  };

  const handleCancel = () => {
    setIsEditing(false);
    setTempProperties({});
    setSaveStatus('');
  };

  const handlePropertyChange = (key, value) => {
    setTempProperties(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = async () => {
    try {
      const success = await updateProperties(tempProperties);
      if (success) {
        setSaveStatus('success');
        setIsEditing(false);
        setTempProperties({});
      } else {
        setSaveStatus('error');
      }
    } catch (err) {
      setSaveStatus('error');
    }
  };

  const handleRefresh = () => {
    loadSystemProperties();
    setSaveStatus('');
  };

  const renderPropertyField = (key, label, type = 'text', category = 'general') => {
    const currentValue = isEditing ? tempProperties[key] || properties[key] : properties[key];
    
    return (
      <Grid item xs={12} md={6} key={key}>
        <TextField
          fullWidth
          label={label}
          value={currentValue || ''}
          onChange={(e) => handlePropertyChange(key, e.target.value)}
          disabled={!isEditing}
          type={type}
          size="small"
          helperText={`${category.toUpperCase()}: ${key}`}
        />
      </Grid>
    );
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Settings /> System Properties
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Error loading system properties: {error}
        </Alert>
      )}

      {saveStatus === 'success' && (
        <Alert severity="success" sx={{ mb: 3 }}>
          System properties updated successfully!
        </Alert>
      )}

      {saveStatus === 'error' && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to update system properties. Please try again.
        </Alert>
      )}

      {/* Action Buttons */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center' }}>
        {!isEditing ? (
          <>
            <Button
              variant="contained"
              onClick={handleEdit}
              startIcon={<Settings />}
            >
              Edit Properties
            </Button>
            <Button
              variant="outlined"
              onClick={handleRefresh}
              startIcon={<Refresh />}
            >
              Refresh
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="contained"
              onClick={handleSave}
              startIcon={<Save />}
              color="success"
            >
              Save Changes
            </Button>
            <Button
              variant="outlined"
              onClick={handleCancel}
            >
              Cancel
            </Button>
          </>
        )}
        
        <Chip 
          label={isEditing ? "Editing Mode" : "View Mode"} 
          color={isEditing ? "warning" : "default"} 
          size="small"
        />
      </Box>

      {/* Security Properties */}
      <Accordion defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMore />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Security color="primary" />
            <Typography variant="h6">Security Settings</Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Card>
            <CardContent>
              <Grid container spacing={3}>
                {renderPropertyField('security.auto_lock_minutes', 'Auto-Lock Minutes', 'number', 'security')}
                {renderPropertyField('security.failed_attempts_limit', 'Failed Attempts Limit', 'number', 'security')}
                {renderPropertyField('security.password_min_length', 'Password Min Length', 'number', 'security')}
                {renderPropertyField('security.session_timeout_hours', 'Session Timeout Hours', 'number', 'security')}
              </Grid>
              
              <Divider sx={{ my: 3 }} />
              
              <Typography variant="subtitle2" gutterBottom>
                Current Security Configuration:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Chip label={`Auto-lock: ${securityProps.autoLockMinutes} min`} size="small" />
                <Chip label={`Failed attempts: ${securityProps.failedAttemptsLimit}`} size="small" />
                <Chip label={`Password length: ${securityProps.passwordMinLength}`} size="small" />
                <Chip label={`Session timeout: ${securityProps.sessionTimeoutHours}h`} size="small" />
              </Box>
            </CardContent>
          </Card>
        </AccordionDetails>
      </Accordion>

      {/* UI Properties */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMore />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Palette color="primary" />
            <Typography variant="h6">UI Settings</Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Card>
            <CardContent>
              <Grid container spacing={3}>
                {renderPropertyField('ui.items_per_page', 'Items Per Page', 'number', 'ui')}
                {renderPropertyField('ui.theme', 'Theme', 'text', 'ui')}
                {renderPropertyField('ui.language', 'Language', 'text', 'ui')}
                {renderPropertyField('ui.date_format', 'Date Format', 'text', 'ui')}
              </Grid>
              
              <Divider sx={{ my: 3 }} />
              
              <Typography variant="subtitle2" gutterBottom>
                Current UI Configuration:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Chip label={`Items/page: ${uiProps.itemsPerPage}`} size="small" />
                <Chip label={`Theme: ${uiProps.theme}`} size="small" />
                <Chip label={`Language: ${uiProps.language}`} size="small" />
                <Chip label={`Date format: ${uiProps.dateFormat}`} size="small" />
              </Box>
            </CardContent>
          </Card>
        </AccordionDetails>
      </Accordion>

      {/* Application Properties */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMore />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Business color="primary" />
            <Typography variant="h6">Application Settings</Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Card>
            <CardContent>
              <Grid container spacing={3}>
                {renderPropertyField('app.name', 'Application Name', 'text', 'app')}
                {renderPropertyField('app.version', 'Version', 'text', 'app')}
                {renderPropertyField('app.company_name', 'Company Name', 'text', 'app')}
                {renderPropertyField('app.default_currency', 'Default Currency', 'text', 'app')}
              </Grid>
              
              <Divider sx={{ my: 3 }} />
              
              <Typography variant="subtitle2" gutterBottom>
                Current Application Configuration:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Chip label={`Name: ${appProps.name}`} size="small" />
                <Chip label={`Version: ${appProps.version}`} size="small" />
                <Chip label={`Company: ${appProps.companyName}`} size="small" />
                <Chip label={`Currency: ${appProps.defaultCurrency}`} size="small" />
              </Box>
            </CardContent>
          </Card>
        </AccordionDetails>
      </Accordion>

      {/* Business Properties */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMore />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Business color="primary" />
            <Typography variant="h6">Business Settings</Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Card>
            <CardContent>
              <Grid container spacing={3}>
                {renderPropertyField('business.fuel_price_decimal_places', 'Fuel Price Decimal Places', 'number', 'business')}
                {renderPropertyField('business.tax_rate', 'Tax Rate (%)', 'number', 'business')}
                {renderPropertyField('business.low_stock_threshold', 'Low Stock Threshold', 'number', 'business')}
              </Grid>
              
              <Divider sx={{ my: 3 }} />
              
              <Typography variant="subtitle2" gutterBottom>
                Current Business Configuration:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Chip label={`Price decimals: ${businessProps.fuelPriceDecimalPlaces}`} size="small" />
                <Chip label={`Tax rate: ${businessProps.taxRate}%`} size="small" />
                <Chip label={`Low stock: ${businessProps.lowStockThreshold}L`} size="small" />
              </Box>
            </CardContent>
          </Card>
        </AccordionDetails>
      </Accordion>

      {/* Technical Info */}
      <Alert severity="info" sx={{ mt: 3 }}>
        <Typography variant="body2">
          <strong>System Properties:</strong> These settings are loaded from the database on application startup 
          and can be configured by administrators. Changes take effect immediately after saving and are 
          used throughout the application for consistent behavior.
        </Typography>
      </Alert>
    </Box>
  );
};

export default SystemProperties;
