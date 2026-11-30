import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  LinearProgress,
  CircularProgress,
  Alert,
} from '@mui/material';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import BatteryChargingFullIcon from '@mui/icons-material/BatteryChargingFull';
import client from '../api/client';
import type { ShuttleStatus } from '../types';

const statusColorMap: Record<string, 'success' | 'warning' | 'error' | 'info'> = {
  idle: 'success',
  moving: 'warning',
  error: 'error',
  charging: 'info',
};

const ShuttlePage: React.FC = () => {
  const [shuttle, setShuttle] = useState<ShuttleStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchShuttle = async () => {
      try {
        const response = await client.get<ShuttleStatus>('/warehouse/shuttle/');
        setShuttle(response.data);
        setError(null);
      } catch {
        setError('Failed to fetch shuttle status.');
      } finally {
        setLoading(false);
      }
    };

    fetchShuttle();
    const interval = setInterval(fetchShuttle, 10000);
    return () => clearInterval(interval);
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
      <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (!shuttle) {
    return (
      <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
        <Alert severity="info">No shuttle information available.</Alert>
      </Box>
    );
  }

  const batteryColor = shuttle.battery_percentage > 50 ? 'success' : shuttle.battery_percentage > 20 ? 'warning' : 'error';

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 3 }}>
        Shuttle Status
      </Typography>

      <Card sx={{ maxWidth: 500, mx: 'auto' }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
            <DirectionsBusIcon sx={{ fontSize: 48, color: 'primary.main' }} />
            <Box>
              <Typography variant="h5" fontWeight="bold">
                {shuttle.identifier}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Shuttle Identifier
              </Typography>
            </Box>
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              Status
            </Typography>
            <Chip
              label={shuttle.status.toUpperCase()}
              color={statusColorMap[shuttle.status] || 'default'}
              sx={{ fontWeight: 'bold', fontSize: '0.875rem' }}
            />
          </Box>

          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <BatteryChargingFullIcon fontSize="small" color={batteryColor} />
              <Typography variant="body2" color="text.secondary">
                Battery
              </Typography>
              <Typography variant="body2" fontWeight="bold" sx={{ ml: 'auto' }}>
                {shuttle.battery_percentage}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={shuttle.battery_percentage}
              color={batteryColor}
              sx={{ height: 10, borderRadius: 5 }}
            />
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ShuttlePage;
