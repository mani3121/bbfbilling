import { createTheme } from '@mui/material/styles';

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0E4D64',
      light: '#1B6E8C',
      dark: '#083344',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#C69738',
      light: '#E6BF63',
      dark: '#966F1E',
      contrastText: '#142026',
    },
    success: {
      main: '#1A6E42',
      light: '#D7F3E2',
    },
    info: {
      main: '#14628C',
      light: '#D9EEFA',
    },
    warning: {
      main: '#B86B0A',
      light: '#FFF0D6',
    },
    error: {
      main: '#BA1A1A',
    },
    background: {
      default: '#F4F2EA',
      paper: '#FFFDF8',
    },
    text: {
      primary: '#10242B',
      secondary: '#4B6169',
    },
    divider: '#DDD6C3',
  },
  shape: {
    borderRadius: 16,
  },
  typography: {
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    h4: {
      fontFamily: "'Cinzel', Georgia, serif",
      fontWeight: 700,
      letterSpacing: '0.01em',
    },
    h5: {
      fontFamily: "'Cinzel', Georgia, serif",
      fontWeight: 700,
      letterSpacing: '0.015em',
    },
    h6: {
      fontFamily: "'Cinzel', Georgia, serif",
      fontWeight: 700,
      letterSpacing: '0.02em',
    },
    subtitle1: {
      fontWeight: 700,
    },
    button: {
      fontWeight: 700,
      textTransform: 'none',
      letterSpacing: '0.01em',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#F4F2EA',
          backgroundImage:
            'radial-gradient(circle at top right, rgba(198, 151, 56, 0.08), transparent 42%), radial-gradient(circle at bottom left, rgba(14, 77, 100, 0.06), transparent 45%)',
          fontVariantNumeric: 'tabular-nums',
        },
        '@media print': {
          body: {
            backgroundColor: '#FFFFFF !important',
            backgroundImage: 'none !important',
          },
          '.no-print': {
            display: 'none !important',
          },
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          border: '1px solid #E2DCCB',
          backgroundImage: 'none',
          backgroundColor: '#FFFDF8',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          paddingInline: 18,
          paddingBlock: 8,
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #0E4D64 0%, #09384A 100%)',
          boxShadow: '0 2px 6px rgba(14, 77, 100, 0.25)',
          '&:hover': {
            background: 'linear-gradient(135deg, #125E7A 0%, #0B4358 100%)',
            boxShadow: '0 6px 16px rgba(14, 77, 100, 0.30)',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 10,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: '#FFFFFF',
        },
      },
    },
  },
});
