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
  Chip,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import StorageIcon from '@mui/icons-material/Storage';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import DonutLargeIcon from '@mui/icons-material/DonutLarge';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import client from '../api/client';
import type { DashboardData, WarehouseLocation } from '../types';
import PageHeader from '../components/PageHeader';
import { statusColors, monoFont } from '../theme';

const AXIS_TICK = { fontSize: 12, fill: '#5b6676' };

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

  const header = <PageHeader title="Dashboard" subtitle="Storage capacity and occupancy over the last 7 days." />;

  if (error) {
    return (
      <Box>
        {header}
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (!dashboard) {
    return (
      <Box>
        {header}
        <Alert severity="info">No dashboard data available.</Alert>
      </Box>
    );
  }

  const { current, history } = dashboard;
  const occupancyPercent = current.total > 0 ? Math.round((current.occupied / current.total) * 100) : 0;
  const occupiedLocations = locations.filter((loc) => loc.is_occupied && !loc.is_transfer_point);
  const occupancyColor = occupancyPercent > 80 ? 'error' : occupancyPercent > 50 ? 'warning' : 'success';

  const statCards = [
    { label: 'Total storage', value: current.total, color: '#3b6fe0', icon: <StorageIcon /> },
    { label: 'Occupied', value: current.occupied, color: statusColors.occupied.accent, icon: <CancelIcon /> },
    { label: 'Free', value: current.free, color: statusColors.free.accent, icon: <CheckCircleIcon /> },
    { label: 'Occupancy', value: `${occupancyPercent}%`, color: '#5b6676', icon: <DonutLargeIcon /> },
  ];

  return (
    <Box>
      {header}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: 2,
          mb: 3,
        }}
      >
        {statCards.map((card) => (
          <Card key={card.label}>
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '8px',
                  display: 'grid',
                  placeItems: 'center',
                  color: card.color,
                  bgcolor: alpha(card.color, 0.12),
                  mb: 2,
                }}
              >
                {card.icon}
              </Box>
              <Typography variant="h4" component="div">
                {card.value}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {card.label}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            7-day occupancy history
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={history} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e3e6eb" />
              <XAxis dataKey="date" tick={AXIS_TICK} tickLine={false} axisLine={false} />
              <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e3e6eb', boxShadow: 'none' }} />
              <Legend iconType="circle" iconSize={8} />
              <Area
                type="monotone"
                dataKey="occupied"
                stackId="1"
                stroke={statusColors.occupied.accent}
                fill={statusColors.occupied.accent}
                fillOpacity={0.2}
                name="Occupied"
              />
              <Area
                type="monotone"
                dataKey="free"
                stackId="1"
                stroke={statusColors.free.accent}
                fill={statusColors.free.accent}
                fillOpacity={0.2}
                name="Free"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, gap: 1 }}>
            <Typography variant="h6">Occupied locations</Typography>
            <Chip label={`${occupancyPercent}% occupancy`} color={occupancyColor} size="small" />
          </Box>
          {occupiedLocations.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No locations are currently occupied.
            </Typography>
          ) : (
            <TableContainer>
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
                      <TableCell sx={{ fontFamily: monoFont, fontWeight: 700 }}>{loc.label}</TableCell>
                      <TableCell sx={{ fontFamily: monoFont }}>{loc.pallet?.pallet_number || '-'}</TableCell>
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
