import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  Alert,
  CircularProgress,
  IconButton,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import client from '../api/client';
import type { WarehouseLocation, LoadPalletRequest } from '../types';

interface LoadDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  locations: WarehouseLocation[];
}

const LoadDialog: React.FC<LoadDialogProps> = ({ open, onClose, onSuccess, locations }) => {
  const [palletNumber, setPalletNumber] = useState('');
  const [barcode, setBarcode] = useState('');
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState<string>('');
  const [destination, setDestination] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const freeLocations = locations.filter((loc) => !loc.is_occupied && !loc.is_transfer_point);

  useEffect(() => {
    if (open) {
      setPalletNumber('');
      setBarcode('');
      setItemName('');
      setQuantity('');
      setDestination('');
      setError(null);
    }
  }, [open]);

  const isValid = () => {
    return (
      palletNumber.trim() !== '' &&
      barcode.trim() !== '' &&
      itemName.trim() !== '' &&
      Number(quantity) > 0 &&
      destination !== ''
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid()) return;

    setLoading(true);
    setError(null);

    try {
      const payload: LoadPalletRequest = {
        pallet_number: palletNumber.trim(),
        barcode: barcode.trim(),
        item_name: itemName.trim(),
        quantity: Number(quantity),
        destination,
      };
      await client.post('/warehouse/load/', payload);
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
          setError(messages || 'Failed to load pallet.');
        } else {
          setError('Failed to load pallet.');
        }
      } else {
        setError('Failed to load pallet. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AddIcon color="primary" />
          <Typography variant="h6">Load Pallet</Typography>
        </Box>
        <IconButton onClick={onClose} size="small" aria-label="close">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              label="Pallet Number"
              value={palletNumber}
              onChange={(e) => setPalletNumber(e.target.value)}
              required
              fullWidth
              autoFocus
            />
            <TextField
              label="Barcode"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Item / Product Name"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Quantity"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              fullWidth
              inputProps={{ min: 1 }}
              error={quantity !== '' && Number(quantity) <= 0}
              helperText={quantity !== '' && Number(quantity) <= 0 ? 'Quantity must be greater than 0' : ''}
            />
            <TextField
              label="Destination Location"
              select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              required
              fullWidth
              helperText={freeLocations.length === 0 ? 'No free locations available' : ''}
            >
              {freeLocations.map((loc) => (
                <MenuItem key={loc.label} value={loc.label}>
                  {loc.label}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} disabled={loading}>Cancel</Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading || !isValid()}
            startIcon={loading ? <CircularProgress size={20} /> : <AddIcon />}
          >
            {loading ? 'Loading...' : 'Load Pallet'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default LoadDialog;
