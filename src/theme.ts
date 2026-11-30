import { createTheme } from '@mui/material/styles';

// Shared status colours: used by the map grid, legend and dashboard so they always match.
export const statusColors = {
  free: { bg: '#f0f9f4', border: '#b7e1c8', fg: '#14693a', accent: '#2f9e5f' },
  occupied: { bg: '#fdf2f1', border: '#f1c4c0', fg: '#a32a22', accent: '#d64538' },
  transfer: { bg: '#eef4ff', border: '#9db8f2', fg: '#1d4ed8', accent: '#3b6fe0' },
} as const;

export const monoFont = '"IBM Plex Mono", "SFMono-Regular", Consolas, "Liberation Mono", monospace';

const theme = createTheme({
  palette: {
    primary: { main: '#1f4fd8', dark: '#1639a5' },
    secondary: { main: '#5b6676' },
    success: { main: '#2f9e5f' },
    error: { main: '#d64538' },
    warning: { main: '#d98a0b' },
    info: { main: '#3b6fe0' },
    background: { default: '#f5f6f8', paper: '#ffffff' },
    text: { primary: '#0f1b2d', secondary: '#5b6676' },
    divider: '#e3e6eb',
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"IBM Plex Sans", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontSize: '1.625rem', fontWeight: 700, letterSpacing: '-0.01em' },
    h5: { fontSize: '1.375rem', fontWeight: 700, letterSpacing: '-0.01em' },
    h6: { fontSize: '1.0625rem', fontWeight: 600 },
    subtitle1: { fontWeight: 600 },
    button: { fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { WebkitFontSmoothing: 'antialiased' } },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { backgroundImage: 'none' } },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderRadius: 12 } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { textTransform: 'none', borderRadius: 8 },
        sizeLarge: { padding: '10px 22px' },
      },
    },
    MuiIconButton: { styleOverrides: { root: { borderRadius: 8 } } },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600 },
        sizeSmall: { height: 24, borderRadius: 6 },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: { root: { borderRadius: 8, backgroundColor: '#ffffff' } },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: ({ theme }) => ({
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: 12,
        }),
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: ({ theme }) => ({ borderColor: theme.palette.divider, padding: '12px 16px' }),
        head: ({ theme }) => ({
          backgroundColor: '#f8f9fb',
          color: theme.palette.text.secondary,
          fontWeight: 600,
          fontSize: '0.8125rem',
        }),
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: { '&:last-child td, &:last-child th': { borderBottom: 0 } },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 16, boxShadow: '0 24px 48px rgba(15, 27, 45, 0.18)' },
      },
    },
    MuiDialogTitle: { styleOverrides: { root: { padding: '20px 24px 12px', fontWeight: 600 } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 10 } } },
    MuiLinearProgress: { styleOverrides: { root: { borderRadius: 6 } } },
    MuiTooltip: { styleOverrides: { tooltip: { fontSize: '0.75rem' } } },
  },
});

export default theme;