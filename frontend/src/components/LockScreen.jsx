import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';

// Material-UI imports
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Avatar,
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
  Container,
  CssBaseline
} from '@mui/material';
import {
  LockOutlined,
  Visibility,
  VisibilityOff,
  Logout,
  Person
} from '@mui/icons-material';

const LockScreen = () => {
  const { user, unlockScreen, lockTime, failedAttempts, logout } = useAuth();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [error, setError] = useState('');

  const handleUnlock = async () => {
    if (!password.trim()) {
      setError('Please enter your password');
      return;
    }

    setIsUnlocking(true);
    setError('');

    try {
      const success = await unlockScreen(password);
      if (!success) {
        setError(`Invalid password. Attempts remaining: ${3 - failedAttempts}`);
        setPassword('');
      }
    } catch (err) {
      setError('Unlock failed. Please try again.');
      setPassword('');
    } finally {
      setIsUnlocking(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleUnlock();
    }
  };

  const handleLogout = () => {
    logout();
  };

  useEffect(() => {
    // Focus password field when component mounts
    const timer = setTimeout(() => {
      const passwordField = document.getElementById('unlock-password');
      if (passwordField) {
        passwordField.focus();
      }
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  if (!user) return null;

  return (
    <>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 9999
        }}
      >
        <Container maxWidth="sm">
          <Card
            sx={{
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              borderRadius: 4,
              overflow: 'hidden'
            }}
          >
            <CardContent sx={{ p: 4 }}>
              {/* Header */}
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Avatar
                  sx={{
                    width: 64,
                    height: 64,
                    bgcolor: 'primary.main',
                    mx: 'auto',
                    mb: 2
                  }}
                >
                  <LockOutlined sx={{ fontSize: 32 }} />
                </Avatar>
                <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
                  Screen Locked
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Enter your password to unlock the screen
                </Typography>
              </Box>

              {/* User Info */}
              <Box
                sx={{
                  bgcolor: 'grey.50',
                  p: 2,
                  borderRadius: 2,
                  mb: 3,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2
                }}
              >
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <Person />
                </Avatar>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    {user.fullName || user.username}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {user.tenant?.displayName || user.tenant?.name}
                  </Typography>
                </Box>
              </Box>

              {/* Lock Time */}
              {lockTime && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2, textAlign: 'center' }}>
                  Locked at {lockTime.toLocaleTimeString()}
                </Typography>
              )}

              {/* Error Alert */}
              {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {error}
                </Alert>
              )}

              {/* Password Input */}
              <TextField
                id="unlock-password"
                fullWidth
                type={showPassword ? 'text' : 'password'}
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isUnlocking}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        disabled={isUnlocking}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
                sx={{ mb: 3 }}
              />

              {/* Action Buttons */}
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleUnlock}
                  disabled={isUnlocking}
                  size="large"
                  sx={{ py: 1.5 }}
                >
                  {isUnlocking ? (
                    <>
                      <CircularProgress size={20} sx={{ mr: 1 }} />
                      Unlocking...
                    </>
                  ) : (
                    'Unlock Screen'
                  )}
                </Button>
                <Button
                  variant="outlined"
                  onClick={handleLogout}
                  startIcon={<Logout />}
                  size="large"
                  sx={{ py: 1.5 }}
                >
                  Logout
                </Button>
              </Box>

              {/* Security Notice */}
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center' }}>
                For security reasons, the screen will automatically lock after 15 minutes of inactivity.
              </Typography>
            </CardContent>
          </Card>
        </Container>
      </Box>
    </>
  );
};

export default LockScreen;
