import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Typography, 
  Grid, 
  Card, 
  CardContent, 
  Button, 
  Box,
  CircularProgress
} from '@mui/material';
import { Link } from 'react-router-dom';
import { useAuth } from '../utils/auth';
import axios from 'axios';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch dashboard stats
    const fetchStats = async () => {
      try {
        // This would be real API calls to get dashboard data
        // For now, we'll use mock data
        const mockStats = {
          totalDonors: 1250,
          totalHospitals: 45,
          bloodUnitsAvailable: 2450,
          emergencyRequests: 12,
          recentDonations: 56
        };
        setStats(mockStats);
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const handleLogout = () => {
    logout();
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4" component="h1" color="primary">
          Dashboard
        </Typography>
        <Button variant="outlined" color="secondary" onClick={handleLogout}>
          Logout
        </Button>
      </Box>
      
      <Typography variant="h6" mb={3}>
        Welcome back, {user?.name}!
      </Typography>
      
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Donors
              </Typography>
              <Typography variant="h4" component="h2" color="primary">
                {stats?.totalDonors || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Hospitals
              </Typography>
              <Typography variant="h4" component="h2" color="primary">
                {stats?.totalHospitals || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Blood Units Available
              </Typography>
              <Typography variant="h4" component="h2" color="primary">
                {stats?.bloodUnitsAvailable || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h5" gutterBottom color="primary">
                Quick Actions
              </Typography>
              <Button 
                variant="contained" 
                color="primary" 
                component={Link} 
                to="/emergency-requests"
                sx={{ mr: 1, mb: 1 }}
              >
                Emergency Requests
              </Button>
              <Button 
                variant="contained" 
                color="primary" 
                component={Link} 
                to="/inventory"
                sx={{ mr: 1, mb: 1 }}
              >
                Inventory
              </Button>
              <Button 
                variant="contained" 
                color="primary" 
                component={Link} 
                to="/donors"
                sx={{ mr: 1, mb: 1 }}
              >
                Donor Management
              </Button>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h5" gutterBottom color="primary">
                Recent Activity
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Recent donations: {stats?.recentDonations || 0} in the last 7 days
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Emergency requests: {stats?.emergencyRequests || 0} active
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;