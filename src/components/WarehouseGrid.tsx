import React from 'react';
import { Box, Paper, Typography, useMediaQuery, useTheme } from '@mui/material';
import InventoryIcon from '@mui/icons-material/Inventory';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import type { WarehouseLocation } from '../types';

interface WarehouseGridProps {
  locations: WarehouseLocation[];
  onLocationClick: (location: WarehouseLocation) => void;
}

const COLUMNS = ['A', 'B', 'C', 'D', 'E'];
const ROWS = [1, 2, 3, 4, 5];

const WarehouseGrid: React.FC<WarehouseGridProps> = ({ locations, onLocationClick }) => {
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down('sm'));

  const getLocation = (col: string, row: number): WarehouseLocation | undefined => {
    const label = `${col}${row}`;
    return locations.find((loc) => loc.label === label);
  };

  const getCellColor = (loc: WarehouseLocation | undefined, label: string): string => {
    if (label === 'A1' || (loc && loc.is_transfer_point)) {
      return '#90caf9'; // blue for transfer point
    }
    if (loc && loc.is_occupied) {
      return '#ef9a9a'; // red for occupied
    }
    return '#a5d6a7'; // green for free
  };

  const getCellHoverColor = (loc: WarehouseLocation | undefined, label: string): string => {
    if (label === 'A1' || (loc && loc.is_transfer_point)) {
      return '#64b5f6';
    }
    if (loc && loc.is_occupied) {
      return '#e57373';
    }
    return '#81c784';
  };

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: `repeat(5, 1fr)`,
        gap: { xs: 0.5, sm: 1, md: 1.5 },
        maxWidth: 700,
        mx: 'auto',
      }}
      role="grid"
      aria-label="Warehouse storage grid"
    >
      {ROWS.map((row) =>
        COLUMNS.map((col) => {
          const label = `${col}${row}`;
          const loc = getLocation(col, row);
          const isTransferPoint = label === 'A1' || (loc?.is_transfer_point ?? false);
          const isOccupied = loc?.is_occupied ?? false;
          const bgColor = getCellColor(loc, label);
          const hoverColor = getCellHoverColor(loc, label);

          return (
            <Paper
              key={label}
              elevation={2}
              role="gridcell"
              aria-label={
                isTransferPoint
                  ? `${label} Transfer Point`
                  : isOccupied
                  ? `${label} Occupied`
                  : `${label} Free`
              }
              onClick={() => {
                if (loc && isOccupied) {
                  onLocationClick(loc);
                }
              }}
              sx={{
                backgroundColor: bgColor,
                cursor: isOccupied ? 'pointer' : 'default',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                aspectRatio: '1',
                minHeight: isSmall ? 56 : 80,
                borderRadius: 1,
                transition: 'all 0.2s',
                border: isTransferPoint ? '2px dashed #1976d2' : '1px solid transparent',
                '&:hover': isOccupied
                  ? {
                      backgroundColor: hoverColor,
                      transform: 'scale(1.03)',
                      boxShadow: 4,
                    }
                  : {},
                p: 0.5,
              }}
            >
              <Typography
                variant={isSmall ? 'body2' : 'h6'}
                fontWeight="bold"
                color="text.primary"
              >
                {label}
              </Typography>
              {isTransferPoint && (
                <SwapHorizIcon
                  fontSize={isSmall ? 'small' : 'medium'}
                  sx={{ color: '#1565c0' }}
                  aria-hidden="true"
                />
              )}
              {isTransferPoint && !isSmall && (
                <Typography variant="caption" color="#1565c0" fontWeight="bold">
                  TRANSFER
                </Typography>
              )}
              {!isTransferPoint && isOccupied && (
                <InventoryIcon
                  fontSize={isSmall ? 'small' : 'medium'}
                  sx={{ color: '#c62828' }}
                  aria-hidden="true"
                />
              )}
              {!isTransferPoint && isOccupied && !isSmall && (
                <Typography variant="caption" color="#c62828" fontWeight="bold">
                  OCCUPIED
                </Typography>
              )}
              {!isTransferPoint && !isOccupied && !isSmall && (
                <Typography variant="caption" color="#2e7d32">
                  FREE
                </Typography>
              )}
            </Paper>
          );
        })
      )}
    </Box>
  );
};

export default WarehouseGrid;
