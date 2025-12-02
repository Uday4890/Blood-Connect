import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Typography, 
  Grid, 
  Card, 
  CardContent, 
  Button, 
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Alert
} from '@mui/material';
import axios from 'axios';

const BloodInventory = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch blood inventory
    const fetchInventory = async () => {
      try {
        // This would be a real API call to get inventory data
        // For now, we'll use mock data
        const mockInventory = [
          { bloodGroup: 'A+', quantity: 150, minThreshold: 100 },
          { bloodGroup: 'A-', quantity: 45, minThreshold: 50 },
          { bloodGroup: 'B+', quantity: 89, minThreshold: 100 },
          { bloodGroup: 'B-', quantity: 25, minThreshold: 30 },
          { bloodGroup: 'AB+', quantity: 12, minThreshold: 20 },
          { bloodGroup: 'AB-', quantity: 8, minThreshold: 15 },
          { bloodGroup: 'O+', quantity: 200, minThreshold: 150 },
          { bloodGroup: 'O-', quantity: 65, minThreshold: 50 }
        ];
        setInventory(mockInventory);
      } catch (err) {
        setError('Failed to fetch inventory data');
        console.error('Error fetching inventory:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchInventory();
  }, []);

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" color="primary" gutterBottom>
        Blood Inventory
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      
      <Grid container spacing={3} mb={4}>
        {inventory.map((item, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card 
              sx={{ 
                textAlign: 'center', 
                backgroundColor: item.quantity < item.minThreshold ? '#ffebee' : 'white',
                border: item.quantity < item.minThreshold ? '2px solid #f44336' : '1px solid #e0e0e0'
              }}
            >
              <CardContent>
                <Typography variant="h6" color="primary">
                  {item.bloodGroup}
                </Typography>
                <Typography variant="h4" color={item.quantity < item.minThreshold ? 'error' : 'inherit'}>
                  {item.quantity}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Units Available
                </Typography>
                {item.quantity < item.minThreshold && (
                  <Typography variant="caption" color="error">
                    Below minimum threshold ({item.minThreshold})
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      
      <Card>
        <CardContent>
          <Typography variant="h5" color="primary" gutterBottom>
            Inventory Details
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Blood Group</TableCell>
                  <TableCell align="right">Available Units</TableCell>
                  <TableCell align="right">Minimum Threshold</TableCell>
                  <TableCell align="right">Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {inventory.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell component="th" scope="row">
                      <Typography variant="h6" color="primary">
                        {item.bloodGroup}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">{item.quantity}</TableCell>
                    <TableCell align="right">{item.minThreshold}</TableCell>
                    <TableCell align="right">
                      {item.quantity < item.minThreshold ? (
                        <Typography color="error">Low Stock</Typography>
                      ) : (
                        <Typography color="success.main">Adequate</Typography>
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <Button variant="outlined" size="small">
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
      
      <Box mt={4} textAlign="center">
        <Button variant="contained" color="primary">
          Add Blood Units
        </Button>
        <Button variant="outlined" color="secondary" sx={{ ml: 2 }}>
          Generate Report
        </Button>
      </Box>
    </Container>
  );
};

export default BloodInventory;