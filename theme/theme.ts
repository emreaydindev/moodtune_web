import { createTheme } from '@mui/material/styles';

declare module '@mui/material/styles' {
  interface Palette {
    surfaceContainer: string;
    surfaceContainerLow: string;
    surfaceContainerHigh: string;
    surfaceContainerHighest: string;
    selectedHover: string;
    danger: string;
    onHoverDanger: string;
  }
  interface PaletteOptions {
    surfaceContainer?: string;
    surfaceContainerLow?: string;
    surfaceContainerHigh?: string;
    surfaceContainerHighest?: string;
    selectedHover: string;
    danger: string;
    onHoverDanger: string;
  }
  interface PaletteColor {
    container?: string;
    on?: string;
  }
  interface SimplePaletteColorOptions {
    container?: string;
    on?: string;
  }
}

/*
 * A deliberately quiet palette: neutral greys, one warm accent, no gradients.
 * Colour comes from the posters, not from the chrome.
 */
export const getCustomTheme = (mode: 'light' | 'dark') => {
  const colors = mode === 'light' ? {
    primary: '#A8541A',
    onPrimary: '#FFFFFF',
    primaryContainer: '#F4E6DA',
    secondary: '#3F6B4F',
    background: '#F7F6F3',
    surface: '#FFFFFF',
    text: '#17171A',
    textSecondary: '#5E6066',
    divider: 'rgba(0,0,0,0.09)',
    surfaceContainerLow: '#F0EFEB',
    surfaceContainer: '#EBEAE5',
    surfaceContainerHigh: '#E4E2DC',
    surfaceContainerHighest: '#DAD8D1',
    selectedHover: '#EAD6C4',
    danger: '#C23B3B',
    onHoverDanger: '#F6E0E0'
  } : {
    primary: '#E9A066',
    onPrimary: '#1E1207',
    primaryContainer: '#2C2219',
    secondary: '#8FBF9F',
    background: '#0F1012',
    surface: '#15161A',
    text: '#ECEBE8',
    textSecondary: '#9A9BA1',
    divider: 'rgba(255,255,255,0.08)',
    surfaceContainerLow: '#15161A',
    surfaceContainer: '#1A1B1F',
    surfaceContainerHigh: '#202226',
    surfaceContainerHighest: '#2A2C31',
    selectedHover: '#3A2C20',
    danger: '#E06A6A',
    onHoverDanger: '#3A1C1C'
  };

  const heading = 'var(--font-sora), Sora, system-ui, sans-serif';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: colors.primary,
        container: colors.primaryContainer,
        on: colors.onPrimary,
        contrastText: colors.onPrimary,
      },
      secondary: {
        main: colors.secondary,
      },
      background: {
        default: colors.background,
        paper: colors.surface,
      },
      text: {
        primary: colors.text,
        secondary: colors.textSecondary,
      },
      divider: colors.divider,
      surfaceContainerLow: colors.surfaceContainerLow,
      surfaceContainer: colors.surfaceContainer,
      surfaceContainerHigh: colors.surfaceContainerHigh,
      surfaceContainerHighest: colors.surfaceContainerHighest,
      selectedHover: colors.selectedHover,
      danger: colors.danger,
      onHoverDanger: colors.onHoverDanger
    },
    shape: {
      borderRadius: 6,
    },
    typography: {
      fontFamily: 'var(--font-inter), Inter, system-ui, sans-serif',
      h1: { fontFamily: heading, fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1.05 },
      h2: { fontFamily: heading, fontWeight: 600, letterSpacing: '-0.025em', lineHeight: 1.1 },
      h3: { fontFamily: heading, fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.15, fontSize: '2.25rem' },
      h4: { fontFamily: heading, fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.2, fontSize: '1.75rem' },
      h5: { fontFamily: heading, fontWeight: 600, letterSpacing: '-0.01em', fontSize: '1.3rem' },
      h6: { fontFamily: heading, fontWeight: 600, letterSpacing: '-0.01em', fontSize: '1.05rem' },
      subtitle2: { fontWeight: 600 },
      button: { fontWeight: 600, letterSpacing: 0 },
      overline: { textTransform: 'none', letterSpacing: 0, fontWeight: 500, fontSize: '0.8rem', lineHeight: 1.5 },
    },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 6,
            textTransform: 'none',
            paddingInline: 16,
          },
        },
      },
      MuiButtonBase: {
        defaultProps: { disableRipple: false },
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: 6, fontWeight: 500 },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: { root: { backgroundImage: 'none' } },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            boxShadow: 'none',
            border: `1px solid ${colors.divider}`,
          },
        },
      },
      MuiAlert: {
        styleOverrides: { root: { borderRadius: 6 } },
      },
      MuiTab: {
        styleOverrides: { root: { textTransform: 'none', fontWeight: 600, minWidth: 0, paddingInline: 4, marginRight: 24 } },
      },
      MuiToggleButton: {
        styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } },
      },
      MuiTooltip: {
        styleOverrides: { tooltip: { fontSize: '0.75rem' } },
      },
    },
  });
};
