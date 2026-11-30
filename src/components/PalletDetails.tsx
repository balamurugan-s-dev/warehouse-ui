import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Divider,
  Chip,
  IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import InventoryIcon from '@mui/icons-material/Inventory';
import type { WarehouseLocation } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface PalletDetailsProps {
  open: boolean;
  location: WarehouseLocation | null;
  onClose: () => void;
  onUnload: (location: WarehouseLocation) => void;
}

const PalletDetails: React.FC<PalletDetailsProps> = ({ open, location, onClose, onUnload }) => {
  const { user } = useAuth();
  const canUnload = user && (user.role === 'admin' || user.role === 'technician');

  if (!location || !location.pallet) return null;

  const { pallet } = location;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <InventoryIcon color="primary" />
          <Typography variant="h6">Location {location.label} — Pallet Details</Typography>
        </Box>
        <IconButton onClick={onClose} size="small" aria-label="close">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">Pallet Number</Typography>
            <Chip label={pallet.pallet_number} color="primary" variant="outlined" />
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">Barcode</Typography>
            <Typography variant="body1" fontFamily="monospace">{pallet.barcode}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">Item Name</Typography>
            <Typography variant="body1">{pallet.item_name}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">Quantity</Typography>
            <Typography variant="body1">{pallet.quantity}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">Loaded At</Typography>
            <Typography variant="body1">{new Date(pallet.loaded_at).toLocaleString()}</Typography>
          </Box>
        </Box>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Close</Button>
        {canUnload && (
          <Button
            variant="contained"
            color="warning"
            onClick={() => onUnload(location)}
          >
            Unload
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default PalletDetails;
