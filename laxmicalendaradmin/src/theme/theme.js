import { createTheme } from '@mui/material/styles';

// Premium palette inspired by Indian calendar/panchang aesthetics: deep maroon
// (kumkum/rani red) as the primary brand color, warm gold as the festive accent,
// an ivory "calendar paper" background, and a peacock-teal info color. Chosen with
// the same WCAG-contrast discipline as the reference design system's vetted
// "premium" palettes (dark/rich primary + gold accent on warm neutrals). Every
// component must consume colors via theme.palette.* - to rebrand, edit only here.
const palette = {
  primary: {
    main: '#7A1F3D',
    light: '#A8375A',
    dark: '#54142A',
    contrastText: '#FFFFFF',
  },
  secondary: {
    main: '#A16207',
    light: '#C68A2E',
    dark: '#7A4B05',
    contrastText: '#FFFFFF',
  },
  error: {
    main: '#C0392B',
    contrastText: '#FFFFFF',
  },
  warning: {
    main: '#B7791F',
    contrastText: '#FFFFFF',
  },
  info: {
    main: '#0E7C7B',
    contrastText: '#FFFFFF',
  },
  success: {
    main: '#1F7A3D',
    contrastText: '#FFFFFF',
  },
  background: {
    default: '#FFF8F0',
    paper: '#FFFFFF',
  },
  text: {
    primary: '#2B1810',
    secondary: '#7A6A5D',
  },
  divider: '#EFE0CE',
};

const theme = createTheme({
  palette,
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: '"Poppins", "Segoe UI", Roboto, sans-serif',
    h4: { fontFamily: '"Playfair Display", serif', fontWeight: 700 },
    h5: { fontFamily: '"Playfair Display", serif', fontWeight: 700 },
    h6: { fontFamily: '"Playfair Display", serif', fontWeight: 700 },
    subtitle1: { fontFamily: '"Playfair Display", serif', fontWeight: 600 },
  },
  shadows: Array(25).fill('none').map((_, i) => (i === 0 ? 'none' : `0 ${i * 1.2}px ${i * 3}px rgba(122, 31, 61, ${0.06 + i * 0.005})`)),
  components: {
    MuiButtonBase: {
      styleOverrides: {
        root: {
          '&.Mui-focusVisible': {
            outline: `2px solid ${palette.secondary.main}`,
            outlineOffset: 2,
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderWidth: 2,
            borderColor: palette.primary.main,
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 10,
        },
        contained: {
          boxShadow: '0 6px 16px rgba(122, 31, 61, 0.25)',
          '&:hover': {
            boxShadow: '0 8px 20px rgba(122, 31, 61, 0.32)',
          },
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
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 10,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
  },
});

export default theme;
