import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Chip, LinearProgress, CircularProgress, Alert, Divider } from '@mui/material';
import { alpha } from '@mui/material/styles';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import BatteryChargingFullIcon from '@mui/icons-material/BatteryChargingFull';
import client from '../api/client';
import type { ShuttleStatus } from '../types';
import PageHeader from '../components/PageHeader';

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

  const header = <PageHeader title="Shuttle status" subtitle="Updates every 10 seconds." />;

  if (error) {
    return (
      <Box>
        {header}
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (!shuttle) {
    return (
      <Box>
        {header}
        <Alert severity="info">No shuttle information available.</Alert>
      </Box>
    );
  }

  const batteryColor = shuttle.battery_percentage > 50 ? 'success' : shuttle.battery_percentage > 20 ? 'warning' : 'error';
  const statusLabel = shuttle.status.charAt(0).toUpperCase() + shuttle.status.slice(1);

  return (
    <Box>
      {header}

      <Card sx={{ maxWidth: 560 }}>
        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, '&:last-child': { pb: { xs: 2.5, sm: 3.5 } } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
              <Box
                sx={(theme) => ({
                  width: 48,
                  height: 48,
                  borderRadius: '12px',
                  display: 'grid',
                  placeItems: 'center',
                  color: 'primary.main',
                  bgcolor: alpha(theme.palette.primary.main, 0.08),
                  flexShrink: 0,
                })}
              >
                <DirectionsBusIcon />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h6" noWrap>
                  {shuttle.identifier}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Shuttle
                </Typography>
              </Box>
            </Box>
            <Chip label={statusLabel} color={statusColorMap[shuttle.status] || 'default'} />
          </Box>

          <Divider sx={{ my: 3 }} />

          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <BatteryChargingFullIcon fontSize="small" color={batteryColor} />
              <Typography variant="body2" color="text.secondary">
                Battery
              </Typography>
            </Box>
            <Typography variant="h5">{shuttle.battery_percentage}%</Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={shuttle.battery_percentage}
            color={batteryColor}
            sx={{ height: 8 }}
          />
        </CardContent>
      </Card>
    </Box>
  );
};

export default ShuttlePage;
