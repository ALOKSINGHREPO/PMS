import PropTypes from 'prop-types';
import React from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import { Box, Grid, IconButton, Typography, Chip, Select, MenuItem, FormControl, InputLabel } from '@mui/material';

// project import
import SearchSection from './SearchSection';
import ProfileSection from './ProfileSection';
import NotificationSection from './NotificationSection';
import { drawerWidth } from 'config.js';

// assets
import MenuTwoToneIcon from '@mui/icons-material/MenuTwoTone';
import logo from 'assets/images/logo.svg';
import { useAuth } from '../../../contexts/AuthContext.jsx';

// ==============================|| HEADER ||============================== //

const Header = ({ drawerToggle }) => {
  const theme = useTheme();
  const { user, selectedBranch, selectBranch, branches } = useAuth();

  return (
    <>
      <Box width={drawerWidth} sx={{ zIndex: 1201 }}>
        <Grid container justifyContent="space-between" alignItems="center">
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <Grid item>
              <Box>
                <img src={logo} alt="Logo" height={50} width={200}/>
              </Box>
            </Grid>
          </Box>
          <Grid item>
            <IconButton
              edge="start"
              sx={{ mr: theme.spacing(1.25) }}
              color="inherit"
              aria-label="open drawer"
              onClick={drawerToggle}
              size="large"
            >
              <MenuTwoToneIcon sx={{ fontSize: '1.5rem' }} />
            </IconButton>
          </Grid>
        </Grid>
      </Box>
      <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <SearchSection theme="light" />
      </Box>
      <Box sx={{ px: 2 }}>
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Select Branch</InputLabel>
          <Select
            value={selectedBranch?.id && branches.some(b => b.id === selectedBranch.id) ? selectedBranch.id : ''}
            label="Select Branch"
            onChange={(e) => {
              const branch = branches.find(b => b.id === e.target.value);
              if (branch) selectBranch(branch);
            }}
          >
            {branches.length === 0 ? (
              <MenuItem value="" disabled>
                Loading branches...
              </MenuItem>
            ) : (
              branches.map((branch) => (
                <MenuItem key={branch.id} value={branch.id}>
                  {branch.branchName}
                </MenuItem>
              ))
            )}
          </Select>
        </FormControl>
      </Box>
      {user?.tenant && (
        <Box sx={{ 
          px: 2,
          py: 1,
          bgcolor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(33, 150, 243, 0.08)',
          borderRadius: 1,
          border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(33, 150, 243, 0.2)'}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 0.5,
          minWidth: 200
        }}>
          <Typography variant="subtitle2" sx={{ 
            color: theme.palette.primary.dark,
            fontWeight: 700,
            fontSize: '0.8rem',
            whiteSpace: 'nowrap'
          }}>
            {user.tenant.displayName || user.tenant.name}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
            <Chip 
              label={user.tenant.businessType}
              size="small"
              sx={{ 
                height: 18,
                fontSize: '0.6rem',
                fontWeight: 500,
                bgcolor: theme.palette.primary.main,
                color: 'white',
                '& .MuiChip-label': { px: 0.5 }
              }}
            />
            <Chip 
              label={user.tenant.subscriptionPlan}
              size="small"
              sx={{ 
                height: 18,
                fontSize: '0.6rem',
                fontWeight: 500,
                bgcolor: theme.palette.success.main,
                color: 'white',
                '& .MuiChip-label': { px: 0.5 }
              }}
            />
            {user.tenant.city && user.tenant.state && (
              <Typography variant="caption" sx={{ 
                color: theme.palette.text.secondary,
                fontSize: '0.65rem',
                fontWeight: 500
              }}>
                📍 {user.tenant.city}, {user.tenant.state}
              </Typography>
            )}
          </Box>
        </Box>
      )}
      <NotificationSection />
      <ProfileSection />
    </>
  );
};

Header.propTypes = {
  drawerToggle: PropTypes.func
};

export default Header;
