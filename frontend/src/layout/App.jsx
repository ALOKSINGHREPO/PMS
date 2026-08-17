import React from 'react';

// material-ui
import { ThemeProvider, StyledEngineProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// third-party
import { useSelector } from 'react-redux';

// project import
import theme from 'themes';
import Routes from 'routes';
import MainRoutes from 'routes/MainRoutes';
import { useAuth } from '../contexts/AuthContext.jsx';
import LockScreen from '../components/LockScreen';
import { AuthProvider } from '../contexts/AuthContext.jsx';
import { SystemPropertiesProvider } from '../contexts/SystemPropertiesContext';
import { ToastProvider } from '../contexts/ToastContext.jsx';
import NavigationScroll from './NavigationScroll';

// ==============================|| APP ||============================== //

const AppContent = () => {
  const { isLocked } = useAuth();
  
  return (
    <>
      <Routes />
      {isLocked && <LockScreen />}
    </>
  );
};

const App = () => {
  const customization = useSelector((state) => state.customization);

  return (
    <>
      {
        <NavigationScroll>
          <StyledEngineProvider injectFirst>
            <ThemeProvider theme={theme(customization)}>
              <CssBaseline />
              <SystemPropertiesProvider>
                <AuthProvider>
                  <ToastProvider>
                    <AppContent />
                  </ToastProvider>
                </AuthProvider>
              </SystemPropertiesProvider>
            </ThemeProvider>
          </StyledEngineProvider>
        </NavigationScroll>
      }
    </>
  );
};

export default App;
