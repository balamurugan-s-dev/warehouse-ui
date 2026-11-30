import React from 'react';
import { Box, ButtonBase, Typography, useTheme } from '@mui/material';
import InventoryIcon from '@mui/icons-material/Inventory';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import type { WarehouseLocation } from '../types';
import { statusColors, monoFont } from '../theme';

interface WarehouseGridProps {
  locations: WarehouseLocation[];
  onLocationClick: (location: WarehouseLocation) => void;
}

const COLUMNS = ['A', 'B', 'C', 'D', 'E'];
const ROWS = [1, 2, 3, 4, 5];

type CellState = 'free' | 'occupied' | 'transfer';
const STATE_LABEL: Record<CellState, string> = {
  free: 'Free',
  occupied: 'Occupied',
  transfer: 'Transfer point',
};

const WarehouseGrid: React.FC<WarehouseGridProps> = ({ locations, onLocationClick }) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(5, 1fr)',
        gap: { xs: 0.75, sm: 1.25 },
        maxWidth: 640,
        mx: 'auto',
      }}
      role="group"
      aria-label="Warehouse storage grid"
    >
      {ROWS.map((row) =>
        COLUMNS.map((col) => {
          const label = `${col}${row}`;
          const loc = locations.find((l) => l.label === label);
          const isTransfer = label === 'A1' || (loc?.is_transfer_point ?? false);
          const isOccupied = loc?.is_occupied ?? false;
          const state: CellState = isTransfer ? 'transfer' : isOccupied ? 'occupied' : 'free';
          const c = statusColors[state];
          const clickable = !!loc && isOccupied && !isTransfer;
          const detail = state === 'occupied' ? loc?.pallet?.pallet_number || STATE_LABEL.occupied : STATE_LABEL[state];

          return (
            <ButtonBase
              key={label}
              disabled={!clickable}
              onClick={() => loc && onLocationClick(loc)}
              aria-label={`${label} ${STATE_LABEL[state]}`}
              focusRipple
              sx={{
                aspectRatio: '1',
                minHeight: { xs: 56, sm: 88 },
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                textAlign: 'left',
                p: { xs: 0.75, sm: 1.5 },
                borderRadius: '10px',
                bgcolor: c.bg,
                border: `1px ${isTransfer ? 'dashed' : 'solid'} ${c.border}`,
                transition: 'transform .15s, box-shadow .15s, border-color .15s',
                '&:hover': clickable
                  ? { transform: 'translateY(-2px)', boxShadow: '0 6px 16px rgba(15,27,45,.10)', borderColor: c.accent }
                  : {},
                '&.Mui-focusVisible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: 2 },
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <Typography
                  sx={{
                    fontFamily: monoFont,
                    fontWeight: 700,
                    fontSize: { xs: '0.8rem', sm: '1rem' },
                    color: 'text.primary',
                  }}
                >
                  {label}
                </Typography>
                <Box sx={{ display: { xs: 'none', sm: 'flex' }, color: c.accent }} aria-hidden="true">
                  {state === 'transfer' && <SwapHorizIcon fontSize="small" />}
                  {state === 'occupied' && <InventoryIcon fontSize="small" />}
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, width: '100%', minWidth: 0 }}>
                <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: c.accent, flexShrink: 0 }} />
                <Typography
                  noWrap
                  sx={{
                    display: { xs: 'none', sm: 'block' },
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: c.fg,
                  }}
                >
                  {detail}
                </Typography>
              </Box>
            </ButtonBase>
          );
        })
      )}
    </Box>
  );
};

export default WarehouseGrid;
