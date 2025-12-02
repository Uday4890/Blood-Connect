import React from 'react';
import { Container, Typography, Grid, Card, CardContent, Button, Box } from '@mui/material';
import { Link } from 'react-router-dom';

const HomePage = () => {
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #fff5f5, #ffebee)' }}>
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box textAlign="center" mb={6}>
          <Typography variant="h2" component="h1" gutterBottom color="primary" fontWeight="bold">
            BloodConnect
          </Typography>
          <Typography variant="h5" color="textSecondary" mb={4}>
            Connecting Donors, Hospitals, and Lives
          </Typography>
          <Typography variant="body1" color="textSecondary" mb={4} maxWidth="600px" mx="auto">
            A comprehensive cloud-based blood bank management system that enables real-time tracking of blood inventory, 
            location-based donor matching, and efficient emergency response.
          </Typography>
        </Box>

        <Grid container spacing={4} justifyContent="center" mb={6}>
          <Grid item xs={12} md={4}>
            <Card elevation={3} sx={{ height: '100%', background: '#fff' }}>
              <CardContent sx={{ textAlign: 'center', height: '100%' }}>
                <Typography variant="h5" gutterBottom color="primary">
                  For Donors
                </Typography>
                <Typography variant="body2" color="textSecondary" mb={2}>
                  Register as a donor, track your donation history, and help save lives in your community.
                </Typography>
                <Button 
                  variant="contained" 
                  color="primary" 
                  component={Link} 
                  to="/register?role=donor"
                  sx={{ mt: 2 }}
                >
                  Register as Donor
                </Button>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Card elevation={3} sx={{ height: '100%', background: '#fff' }}>
              <CardContent sx={{ textAlign: 'center', height: '100%' }}>
                <Typography variant="h5" gutterBottom color="primary">
                  For Hospitals
                </Typography>
                <Typography variant="body2" color="textSecondary" mb={2}>
                  Manage blood inventory, request emergency donations, and connect with local donors.
                </Typography>
                <Button 
                  variant="contained" 
                  color="primary" 
                  component={Link} 
                  to="/register?role=hospital"
                  sx={{ mt: 2 }}
                >
                  Register as Hospital
                </Button>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Card elevation={3} sx={{ height: '100%', background: '#fff' }}>
              <CardContent sx={{ textAlign: 'center', height: '100%' }}>
                <Typography variant="h5" gutterBottom color="primary">
                  For Administrators
                </Typography>
                <Typography variant="body2" color="textSecondary" mb={2}>
                  Oversee the entire system, manage users, and ensure smooth operations.
                </Typography>
                <Button 
                  variant="contained" 
                  color="primary" 
                  component={Link} 
                  to="/login"
                  sx={{ mt: 2 }}
                >
                  Login
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Box textAlign="center" mt={8}>
          <Typography variant="h4" gutterBottom color="primary">
            How It Works
          </Typography>
          <Grid container spacing={4} mt={2}>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" color="primary">1. Register</Typography>
              <Typography variant="body2" color="textSecondary">
                Donors and hospitals create accounts with their details and location information.
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" color="primary">2. Connect</Typography>
              <Typography variant="body2" color="textSecondary">
                The system matches donors with hospitals based on blood type and location.
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" color="primary">3. Save Lives</Typography>
              <Typography variant="body2" color="textSecondary">
                Donors donate blood, hospitals manage inventory, and emergency requests are fulfilled.
              </Typography>
            </Grid>
          </Grid>
        </Box>
      </Container>
    </div>
  );
};

export default HomePage;