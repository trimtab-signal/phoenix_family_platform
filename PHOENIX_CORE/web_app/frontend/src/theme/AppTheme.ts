import { createTheme, Theme } from '@mui/material/styles';

export interface ThemeConfig {
  palette: {
    mode: 'light' | 'dark';
    primary: { main: string; light: string; dark: string };
    secondary: { main: string; light: string; dark: string };
    success: { main: string };
    warning: { main: string };
    error: { main: string };
    background: { default: string; paper: string };
  };
  name: string;
}

export const themeConfigs: Record<string, ThemeConfig> = {
  matteBlack: {
    palette: {
      mode: 'dark',
      primary: { main: '#bb86fc', light: '#cfb3ff', dark: '#8858e6' },
      secondary: { main: '#03dac6', light: '#6effff', dark: '#00a693' },
      success: { main: '#4caf50' },
      warning: { main: '#ff9800' },
      error: { main: '#f44336' },
      background: { default: '#0a0a0a', paper: '#1a1a1a' },
    },
    name: '⚫ Matte Black',
  },
  dark: {
    palette: {
      mode: 'dark',
      primary: { main: '#90caf9', light: '#e3f2fd', dark: '#42a5f5' },
      secondary: { main: '#f48fb1', light: '#fce4ec', dark: '#c2185b' },
      success: { main: '#81c784' },
      warning: { main: '#ffb74d' },
      error: { main: '#e57373' },
      background: { default: '#121212', paper: '#1e1e1e' },
    },
    name: '🌙 Dark Mode',
  },
  default: {
    palette: {
      mode: 'light',
      primary: { main: '#667eea', light: '#8fa7f0', dark: '#4a5bb8' },
      secondary: { main: '#764ba2', light: '#9b7bc4', dark: '#533371' },
      success: { main: '#4facfe' },
      warning: { main: '#f8b500' },
      error: { main: '#ff6b6b' },
      background: { default: '#f8f9fa', paper: '#fbfbfc' },
    },
    name: '🎨 Default',
  },
  calm: {
    palette: {
      mode: 'light',
      primary: { main: '#4a90e2', light: '#6ba3f0', dark: '#357abd' },
      secondary: { main: '#7b68ee', light: '#9b8af0', dark: '#5a4fcf' },
      success: { main: '#50c878' },
      warning: { main: '#f4a460' },
      error: { main: '#ff7f7f' },
      background: { default: '#f0f8ff', paper: '#fbfbfc' },
    },
    name: '💙 Calm Blue',
  },
  playful: {
    palette: {
      mode: 'light',
      primary: { main: '#ff6b9d', light: '#ff9bc1', dark: '#e6397c' },
      secondary: { main: '#4ecdc4', light: '#7dd8d1', dark: '#26a69a' },
      success: { main: '#ffd93d' },
      warning: { main: '#ff8c42' },
      error: { main: '#ff6b6b' },
      background: { default: '#fff5f7', paper: '#fbfbfc' },
    },
    name: '💖 Playful Pink',
  },
  nature: {
    palette: {
      mode: 'light',
      primary: { main: '#2e7d32', light: '#4caf50', dark: '#1b5e20' },
      secondary: { main: '#8bc34a', light: '#bef67a', dark: '#689f38' },
      success: { main: '#4caf50' },
      warning: { main: '#ff9800' },
      error: { main: '#f44336' },
      background: { default: '#f1f8e9', paper: '#fbfbfc' },
    },
    name: '🌿 Nature Green',
  },
};

export const createAppTheme = (themeName: string): Theme => {
  const themeConfig = themeConfigs[themeName] || themeConfigs.matteBlack; // Default to matte black

  return createTheme({
    ...themeConfig,
    typography: {
      fontFamily: '"Segoe UI", "Roboto", "Helvetica", "Arial", sans-serif',
      h3: { fontWeight: 700 },
      h4: { fontWeight: 600 },
      h5: { fontWeight: 500 },
      h6: { fontWeight: 500 },
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            boxShadow:
              themeConfig.palette.mode === 'dark'
                ? '0 8px 32px rgba(0,0,0,0.4)'
                : '0 8px 32px rgba(0,0,0,0.08)',
            borderRadius: '12px',
            border:
              themeConfig.palette.mode === 'dark'
                ? '1px solid rgba(255,255,255,0.1)'
                : '1px solid rgba(0,0,0,0.1)',
            backdropFilter: 'blur(10px)',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: '12px',
            textTransform: 'none',
            fontWeight: 600,
            padding: '12px 24px',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow:
                themeConfig.palette.mode === 'dark'
                  ? '0 8px 25px rgba(187, 134, 252, 0.3)'
                  : '0 8px 25px rgba(102, 126, 234, 0.3)',
            },
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backdropFilter: 'blur(20px)',
            backgroundColor:
              themeConfig.palette.mode === 'dark'
                ? 'rgba(26, 26, 26, 0.9)'
                : 'rgba(255, 255, 255, 0.9)',
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              '&:hover fieldset': {
                borderColor: themeConfig.palette.primary.main,
              },
            },
          },
        },
      },
    },
    shape: {
      borderRadius: 12,
    },
  });
};
