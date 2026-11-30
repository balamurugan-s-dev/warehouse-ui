import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';
import client from '../api/client';
import type { WarehouseLocation } from '../types';

interface UnloadConfirmProps {
  open: boolean;
  location: WarehouseLocation | null;
  onClose: () => void;
  onSuccess: () => void;
}

const UnloadConfirm: React.FC<UnloadConfirmProps> = ({ open, location, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUnload = async () => {
    if (!location) return;

    setLoading(true);
    setError(null);

    try {
      await client.post('/warehouse/unload/', { location: location.label });
      onSuccess();
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosErr = err as { response?: { data?: Record<string, unknown> } };
        const data = axiosErr.response?.data;
        if (data) {
          const messages = Object.entries(data)
            .map(([key, val]) => {
              if (Array.isArray(val)) return `${key}: ${val.join(', ')}`;
              return `${key}: ${val}`;
            })
            .join('; ');
          setError(messages || 'Failed to unload pallet.');
        } else {
          setError('Failed to unload pallet.');
        }
      } else {
        setError('Failed to unload pallet. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const palletNumber = location?.pallet?.pallet_number || 'Unknown';
  const locationLabel = location?.label || 'Unknown';

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Confirm Unload</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <DialogContentText>
          Unload pallet <strong>{palletNumber}</strong> from <strong>{locationLabel}</strong>?
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={loading}>Cancel</Button>
        <Button
          variant="contained"
          color="warning"
          onClick={handleUnload}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : undefined}
        >
          {loading ? 'Unloading...' : 'Unload'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UnloadConfirm;
