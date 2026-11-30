import React, { useState, useEffect, useCallback } from 'react';
import { Box, Button, Card, CardContent, Typography, Snackbar, Alert, CircularProgress } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import client from '../api/client';
import type { WarehouseLocation } from '../types';
import { useAuth } from '../contexts/AuthContext';
import WarehouseGrid from '../components/WarehouseGrid';
import PalletDetails from '../components/PalletDetails';
import LoadDialog from '../components/LoadDialog';
import UnloadConfirm from '../components/UnloadConfirm';
import PageHeader from '../components/PageHeader';
import { statusColors } from '../theme';

const LEGEND = [
  { label: 'Free', color: statusColors.free.accent },
  { label: 'Occupied', color: statusColors.occupied.accent },
  { label: 'Transfer point', color: statusColors.transfer.accent },
];

const WarehouseMapPage: React.FC = () => {
  const { user } = useAuth();
  const [locations, setLocations] = useState<WarehouseLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<WarehouseLocation | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [loadOpen, setLoadOpen] = useState(false);
  const [unloadOpen, setUnloadOpen] = useState(false);
  const [unloadTarget, setUnloadTarget] = useState<WarehouseLocation | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const canLoad = user && (user.role === 'admin' || user.role === 'technician');

  const fetchLocations = useCallback(async () => {
    try {
      const response = await client.get<WarehouseLocation[]>('/warehouse/locations/');
      setLocations(response.data);
      setError(null);
    } catch {
      setError('Failed to fetch warehouse locations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLocations();
    const interval = setInterval(fetchLocations, 5000);
    return () => clearInterval(interval);
  }, [fetchLocations]);

  const handleLocationClick = (location: WarehouseLocation) => {
    if (location.is_occupied && location.pallet) {
      setSelectedLocation(location);
      setDetailsOpen(true);
    }
  };

  const handleUnloadRequest = (location: WarehouseLocation) => {
    setDetailsOpen(false);
    setUnloadTarget(location);
    setUnloadOpen(true);
  };

  const handleUnloadSuccess = () => {
    setUnloadOpen(false);
    setUnloadTarget(null);
    setSnackbar({ open: true, message: 'Pallet unloaded successfully!', severity: 'success' });
    fetchLocations();
  };

  const handleLoadSuccess = () => {
    setLoadOpen(false);
    setSnackbar({ open: true, message: 'Pallet loaded successfully!', severity: 'success' });
    fetchLocations();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  const storage = locations.filter((l) => !l.is_transfer_point && l.label !== 'A1');
  const occupiedCount = storage.filter((l) => l.is_occupied).length;
  const freeCount = storage.length - occupiedCount;

  return (
    <Box>
      <PageHeader
        title="Warehouse map"
        subtitle="Select an occupied bay to see its pallet. Updates every 5 seconds."
        action={
          canLoad ? (
            <Button
              variant="contained"
              size="large"
              startIcon={<AddIcon />}
              onClick={() => setLoadOpen(true)}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              Load pallet
            </Button>
          ) : undefined
        }
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Card>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 1.5,
            px: { xs: 2, sm: 3 },
            py: 2,
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Box sx={{ display: 'flex', gap: 2.5, flexWrap: 'wrap' }}>
            {LEGEND.map((item) => (
              <Box key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color }} />
                <Typography variant="body2" color="text.secondary">
                  {item.label}
                </Typography>
              </Box>
            ))}
          </Box>
          <Typography variant="body2" color="text.secondary">
            <Typography component="span" variant="body2" fontWeight={600} color="text.primary">
              {freeCount}
            </Typography>{' '}
            free of {storage.length} bays
            {occupiedCount > 0 && `, ${occupiedCount} occupied`}
          </Typography>
        </Box>
        <CardContent sx={{ p: { xs: 2, sm: 4 }, '&:last-child': { pb: { xs: 2, sm: 4 } } }}>
          <WarehouseGrid locations={locations} onLocationClick={handleLocationClick} />
        </CardContent>
      </Card>

      <PalletDetails
        open={detailsOpen}
        location={selectedLocation}
        onClose={() => setDetailsOpen(false)}
        onUnload={handleUnloadRequest}
      />

      <LoadDialog
        open={loadOpen}
        onClose={() => setLoadOpen(false)}
        onSuccess={handleLoadSuccess}
        locations={locations}
      />

      <UnloadConfirm
        open={unloadOpen}
        location={unloadTarget}
        onClose={() => {
          setUnloadOpen(false);
          setUnloadTarget(null);
        }}
        onSuccess={handleUnloadSuccess}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default WarehouseMapPage;
