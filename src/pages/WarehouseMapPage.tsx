import React, { useState, useEffect, useCallback } from 'react';
import { Box, Typography, Fab, Snackbar, Alert, CircularProgress } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import client from '../api/client';
import type { WarehouseLocation } from '../types';
import { useAuth } from '../contexts/AuthContext';
import WarehouseGrid from '../components/WarehouseGrid';
import PalletDetails from '../components/PalletDetails';
import LoadDialog from '../components/LoadDialog';
import UnloadConfirm from '../components/UnloadConfirm';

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

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>
        Warehouse Map
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Click an occupied cell to view pallet details. Auto-refreshes every 5 seconds.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <WarehouseGrid locations={locations} onLocationClick={handleLocationClick} />

      <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box sx={{ width: 16, height: 16, borderRadius: 0.5, backgroundColor: '#a5d6a7' }} />
          <Typography variant="caption">Free</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box sx={{ width: 16, height: 16, borderRadius: 0.5, backgroundColor: '#ef9a9a' }} />
          <Typography variant="caption">Occupied</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box sx={{ width: 16, height: 16, borderRadius: 0.5, backgroundColor: '#90caf9', border: '1px dashed #1976d2' }} />
          <Typography variant="caption">Transfer Point</Typography>
        </Box>
      </Box>

      {canLoad && (
        <Fab
          color="primary"
          aria-label="Load Pallet"
          onClick={() => setLoadOpen(true)}
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
          }}
        >
          <AddIcon />
        </Fab>
      )}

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
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default WarehouseMapPage;
