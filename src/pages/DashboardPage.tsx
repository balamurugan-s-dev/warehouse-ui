import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
} from '@mui/material';
import StorageIcon from '@mui/icons-material/Storage';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import client from '../api/client';
import type { DashboardData, WarehouseLocation } from '../types';

const DashboardPage: React.FC = () => {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [locations, setLocations] = useState<WarehouseLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, locRes] = await Promise.all([
          client.get<DashboardData>('/warehouse/dashboard/'),
          client.get<WarehouseLocation[]>('/warehouse/locations/'),
        ]);
        setDashboard(dashRes.data);
        setLocations(locRes.data);
        setError(null);
      } catch {
        setError('Failed to fetch dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (!dashboard) {
    return (
      <Box sx={{ mt: 4 }}>
        <Alert severity="info">No dashboard data available.</Alert>
      </Box>
    );
  }

  const { current, history } = dashboard;
  const occupancyPercent = current.total > 0 ? Math.round((current.occupied / current.total) * 100) : 0;
  const occupiedLocations = locations.filter((loc) => loc.is_occupied && !loc.is_transfer_point);

  const statCards = [
    {
      label: 'Occupied',
      value: current.occupied,
      color: '#f44336',
      icon: <CancelIcon sx={{ fontSize: 40, color: '#f44336' }} />,
    },
    {
      label: 'Free',
      value: current.free,
      color: '#4caf50',
      icon: <CheckCircleIcon sx={{ fontSize: 40, color: '#4caf50' }} />,
    },
    {
      label: 'Total Storage',
      value: current.total,
      color: '#2196f3',
      icon: <StorageIcon sx={{ fontSize: 40, color: '#2196f3' }} />,
    },
  ];

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 3 }}>
        Auditor Dashboard
      </Typography>

      {/* Stat Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
          gap: 2,
          mb: 4,
        }}
      >
        {statCards.map((card) => (
          <Card key={card.label}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {card.icon}
              <Box>
                <Typography variant="h4" fontWeight="bold" color={card.color}>
                  {card.value}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {card.label}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Chart */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            7-Day Occupancy History
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={history}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="occupied"
                stackId="1"
                stroke="#f44336"
                fill="#ef9a9a"
                name="Occupied"
              />
              <Area
                type="monotone"
                dataKey="free"
                stackId="1"
                stroke="#4caf50"
                fill="#a5d6a7"
                name="Free"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Occupancy Info */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">Occupied Locations</Typography>
            <Chip label={`${occupancyPercent}% Occupancy`} color={occupancyPercent > 80 ? 'error' : occupancyPercent > 50 ? 'warning' : 'success'} />
          </Box>
          {occupiedLocations.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No locations are currently occupied.
            </Typography>
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Location</TableCell>
                    <TableCell>Pallet</TableCell>
                    <TableCell>Item</TableCell>
                    <TableCell align="right">Quantity</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {occupiedLocations.map((loc) => (
                    <TableRow key={loc.label}>
                      <TableCell>
                        <Chip label={loc.label} size="small" color="error" variant="outlined" />
                      </TableCell>
                      <TableCell>{loc.pallet?.pallet_number || '-'}</TableCell>
                      <TableCell>{loc.pallet?.item_name || '-'}</TableCell>
                      <TableCell align="right">{loc.pallet?.quantity ?? '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default DashboardPage;
