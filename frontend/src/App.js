import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import DonorDashboard from './pages/DonorDashboard';
import HospitalDashboard from './pages/HospitalDashboard';
import AdminDashboard from './pages/AdminDashboard';
import EmergencyRequests from './pages/EmergencyRequests';
import BloodInventory from './pages/BloodInventory';
import DonorManagement from './pages/DonorManagement';
import Profile from './pages/Profile';
import PrivateRoute from './components/PrivateRoute';

// Create a theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#d32f2f', // Red color for blood bank theme
    },
    secondary: {
      main: '#f50057',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    fontFamily: [
      'Roboto',
      'Arial',
      'sans-serif'
    ].join(','),
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            
            {/* Protected routes */}
            <Route 
              path="/dashboard" 
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/donor" 
              element={
                <PrivateRoute allowedRoles={['donor']}>
                  <DonorDashboard />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/hospital" 
              element={
                <PrivateRoute allowedRoles={['hospital']}>
                  <HospitalDashboard />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/admin" 
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/emergency-requests" 
              element={
                <PrivateRoute>
                  <EmergencyRequests />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/inventory" 
              element={
                <PrivateRoute>
                  <BloodInventory />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/donors" 
              element={
                <PrivateRoute allowedRoles={['hospital', 'admin']}>
                  <DonorManagement />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/profile" 
              element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              } 
            />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;