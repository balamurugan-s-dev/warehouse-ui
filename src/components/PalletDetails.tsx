import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Chip,
  IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import type { WarehouseLocation } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { monoFont } from '../theme';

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
  const rows: Array<{ label: string; value: React.ReactNode }> = [
    { label: 'Item', value: pallet.item_name },
    { label: 'Quantity', value: pallet.quantity },
    {
      label: 'Barcode',
      value: <Typography sx={{ fontFamily: monoFont, fontSize: '0.9rem' }}>{pallet.barcode}</Typography>,
    },
    { label: 'Loaded', value: new Date(pallet.loaded_at).toLocaleString() },
  ];

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
        <Box>
          <Typography variant="h6">Pallet {pallet.pallet_number}</Typography>
          <Chip label={`Location ${location.label}`} size="small" variant="outlined" sx={{ mt: 0.75 }} />
        </Box>
        <IconButton onClick={onClose} size="small" aria-label="Close">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Box>
          {rows.map((row, i) => (
            <Box
              key={row.label}
              sx={{
                display: 'grid',
                gridTemplateColumns: '110px 1fr',
                alignItems: 'center',
                gap: 2,
                py: 1.5,
                borderTop: i === 0 ? 1 : 0,
                borderBottom: 1,
                borderColor: 'divider',
              }}
            >
              <Typography variant="body2" color="text.secondary">
                {row.label}
              </Typography>
              <Typography variant="body1" component="div" fontWeight={500}>
                {row.value}
              </Typography>
            </Box>
          ))}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} color="inherit">
          Close
        </Button>
        {canUnload && (
          <Button variant="contained" color="warning" onClick={() => onUnload(location)}>
            Unload pallet
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default PalletDetails;
