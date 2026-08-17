import React from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';

// Material-UI imports
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Alert,
  Chip
} from '@mui/material';
import {
  Lock,
  LockOpen,
  Schedule,
  Security,
  Timer
} from '@mui/icons-material';

const LockScreenDemo = () => {
  const { user, isLocked, lockScreen, lockTime } = useAuth();

  const handleLockScreen = () => {
    lockScreen();
  };

  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
        🔒 Lock Screen Demo
      </Typography>

      {/* User Info */}
      <Card sx={{ mb: 3, bgcolor: 'primary.50' }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Current User
          </Typography>
          <Typography variant="body2">
            <strong>Name:</strong> {user?.fullName || user?.username}
          </Typography>
          <Typography variant="body2">
            <strong>Role:</strong> {user?.role}
          </Typography>
          <Typography variant="body2">
            <strong>Tenant:</strong> {user?.tenant?.displayName || user?.tenant?.name}
          </Typography>
          <Typography variant="body2">
            <strong>Status:</strong> 
            <Chip 
              label={isLocked ? "Locked" : "Unlocked"} 
              color={isLocked ? "warning" : "success"} 
              size="small" 
              sx={{ ml: 1 }}
            />
          </Typography>
        </CardContent>
      </Card>

      {/* Lock Screen Info */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Lock /> Lock Screen Features
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Security color="primary" />
                <Typography variant="body2">
                  <strong>Quick Security:</strong> Lock screen without logging out
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Timer color="primary" />
                <Typography variant="body2">
                  <strong>Auto-Lock:</strong> Locks after 15 minutes of inactivity
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <LockOpen color="primary" />
                <Typography variant="body2">
                  <strong>Easy Unlock:</strong> Use current password to unlock
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Schedule color="primary" />
                <Typography variant="body2">
                  <strong>Session Preserved:</strong> User stays logged in
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Test Lock Screen
          </Typography>
          
          <Button
            variant="contained"
            onClick={handleLockScreen}
            disabled={isLocked}
            startIcon={<Lock />}
            size="large"
            sx={{ mr: 2 }}
          >
            Lock Screen Now
          </Button>

          {isLocked && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Screen is locked! Enter your password to unlock.
            </Alert>
          )}

          {lockTime && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
              Last locked at: {lockTime.toLocaleString()}
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Usage Instructions */}
      <Alert severity="info">
        <Typography variant="body2" component="div">
          <strong>How to use:</strong>
          <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
            <li>Click "Lock Screen Now" or use the profile menu</li>
            <li>Screen will lock and show password prompt</li>
            <li>Enter your current password to unlock</li>
            <li>Auto-locks after 15 minutes of inactivity</li>
            <li>Failed attempts (3+) will logout the user</li>
          </ul>
        </Typography>
      </Alert>

      {/* Profile Menu Integration */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Profile Menu Integration
          </Typography>
          <Typography variant="body2" color="text.secondary">
            The lock screen is also available in the profile menu (top right corner):
          </Typography>
          <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
            <Typography variant="caption" component="div">
              Profile → Settings<br/>
              Profile → Profile<br/>
              Profile → My Messages<br/>
              Profile → <strong>Lock Screen</strong> ← Click here<br/>
              Profile → Logout
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LockScreenDemo;
