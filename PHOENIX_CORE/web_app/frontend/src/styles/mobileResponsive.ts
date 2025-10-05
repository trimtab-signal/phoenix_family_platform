import { Theme } from '@mui/material/styles';
import { useState, useEffect } from 'react';

export const mobileResponsiveStyles = {
  // Container styles for mobile
  mobileContainer: (theme: Theme) => ({
    padding: theme.spacing(1),
    [theme.breakpoints.up('sm')]: {
      padding: theme.spacing(2),
    },
    [theme.breakpoints.up('md')]: {
      padding: theme.spacing(3),
    },
  }),

  // Card styles for mobile
  mobileCard: (theme: Theme) => ({
    margin: theme.spacing(0.5),
    [theme.breakpoints.up('sm')]: {
      margin: theme.spacing(1),
    },
    [theme.breakpoints.up('md')]: {
      margin: theme.spacing(2),
    },
  }),

  // Button styles for mobile
  mobileButton: (theme: Theme) => ({
    fontSize: '0.875rem',
    padding: theme.spacing(1, 2),
    [theme.breakpoints.down('sm')]: {
      fontSize: '0.75rem',
      padding: theme.spacing(0.5, 1),
      minWidth: 'auto',
    },
  }),

  // Typography styles for mobile
  mobileTypography: (theme: Theme) => ({
    h4: {
      fontSize: '1.5rem',
      [theme.breakpoints.down('sm')]: {
        fontSize: '1.25rem',
      },
    },
    h5: {
      fontSize: '1.25rem',
      [theme.breakpoints.down('sm')]: {
        fontSize: '1.1rem',
      },
    },
    h6: {
      fontSize: '1.1rem',
      [theme.breakpoints.down('sm')]: {
        fontSize: '1rem',
      },
    },
  }),

  // Input field styles for mobile
  mobileTextField: (theme: Theme) => ({
    '& .MuiInputBase-root': {
      fontSize: '1rem',
      [theme.breakpoints.down('sm')]: {
        fontSize: '16px', // Prevents zoom on iOS
      },
    },
    '& .MuiInputLabel-root': {
      fontSize: '1rem',
      [theme.breakpoints.down('sm')]: {
        fontSize: '0.9rem',
      },
    },
  }),

  // Tabs styles for mobile
  mobileTabs: (theme: Theme) => ({
    '& .MuiTab-root': {
      fontSize: '0.875rem',
      minWidth: 'auto',
      padding: theme.spacing(1, 1.5),
      [theme.breakpoints.down('sm')]: {
        fontSize: '0.75rem',
        padding: theme.spacing(0.5, 1),
        minWidth: 60,
      },
    },
    '& .MuiTabs-scrollButtons': {
      [theme.breakpoints.down('sm')]: {
        width: 32,
      },
    },
  }),

  // List styles for mobile
  mobileList: (theme: Theme) => ({
    '& .MuiListItem-root': {
      padding: theme.spacing(1),
      [theme.breakpoints.down('sm')]: {
        padding: theme.spacing(0.5),
      },
    },
    '& .MuiListItemText-primary': {
      fontSize: '1rem',
      [theme.breakpoints.down('sm')]: {
        fontSize: '0.9rem',
      },
    },
    '& .MuiListItemText-secondary': {
      fontSize: '0.875rem',
      [theme.breakpoints.down('sm')]: {
        fontSize: '0.8rem',
      },
    },
  }),

  // Dialog styles for mobile
  mobileDialog: (theme: Theme) => ({
    '& .MuiDialog-paper': {
      margin: theme.spacing(1),
      [theme.breakpoints.down('sm')]: {
        margin: theme.spacing(0.5),
        width: 'calc(100% - 16px)',
        maxHeight: 'calc(100% - 16px)',
      },
    },
  }),

  // Grid styles for mobile
  mobileGrid: (theme: Theme) => ({
    [theme.breakpoints.down('sm')]: {
      '& .MuiGrid-item': {
        paddingLeft: theme.spacing(0.5),
        paddingTop: theme.spacing(0.5),
      },
    },
  }),

  // Chip styles for mobile
  mobileChip: (theme: Theme) => ({
    fontSize: '0.8125rem',
    height: 28,
    [theme.breakpoints.down('sm')]: {
      fontSize: '0.75rem',
      height: 24,
    },
  }),

  // Avatar styles for mobile
  mobileAvatar: (theme: Theme) => ({
    width: 40,
    height: 40,
    [theme.breakpoints.down('sm')]: {
      width: 32,
      height: 32,
    },
  }),

  // Icon button styles for mobile
  mobileIconButton: (theme: Theme) => ({
    padding: theme.spacing(1),
    [theme.breakpoints.down('sm')]: {
      padding: theme.spacing(0.5),
    },
  }),

  // App bar styles for mobile
  mobileAppBar: (theme: Theme) => ({
    '& .MuiToolbar-root': {
      minHeight: 56,
      [theme.breakpoints.down('sm')]: {
        minHeight: 48,
        paddingLeft: theme.spacing(1),
        paddingRight: theme.spacing(1),
      },
    },
  }),

  // Floating action button for mobile
  mobileFab: (theme: Theme) => ({
    position: 'fixed',
    bottom: theme.spacing(2),
    right: theme.spacing(2),
    [theme.breakpoints.down('sm')]: {
      bottom: theme.spacing(1),
      right: theme.spacing(1),
      width: 48,
      height: 48,
    },
  }),

  // Touch-friendly improvements
  touchFriendly: (theme: Theme) => ({
    minHeight: 44, // iOS HIG minimum touch target
    minWidth: 44,
    [theme.breakpoints.down('sm')]: {
      minHeight: 48, // Android Material Design minimum
      minWidth: 48,
    },
  }),

  // Swipe gestures container
  swipeContainer: {
    touchAction: 'pan-y',
    WebkitOverflowScrolling: 'touch',
  },

  // Safe area for notched devices
  safeArea: {
    paddingTop: 'env(safe-area-inset-top)',
    paddingBottom: 'env(safe-area-inset-bottom)',
    paddingLeft: 'env(safe-area-inset-left)',
    paddingRight: 'env(safe-area-inset-right)',
  },

  // PWA specific styles
  pwaInstallBanner: (theme: Theme) => ({
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: theme.zIndex.snackbar + 1,
    [theme.breakpoints.down('sm')]: {
      position: 'relative',
      margin: theme.spacing(1),
    },
  }),

  // Accessibility improvements for mobile
  a11yMobile: (theme: Theme) => ({
    '&:focus-visible': {
      outline: `2px solid ${theme.palette.primary.main}`,
      outlineOffset: 2,
    },
    [theme.breakpoints.down('sm')]: {
      '&:focus-visible': {
        outline: `3px solid ${theme.palette.primary.main}`,
        outlineOffset: 3,
      },
    },
  }),
};

// Utility functions for responsive behavior
export const isMobile = (): boolean => {
  return window.innerWidth < 600;
};

export const isTablet = (): boolean => {
  return window.innerWidth >= 600 && window.innerWidth < 960;
};

export const isDesktop = (): boolean => {
  return window.innerWidth >= 960;
};

export const getViewportSize = (): 'mobile' | 'tablet' | 'desktop' => {
  if (isMobile()) return 'mobile';
  if (isTablet()) return 'tablet';
  return 'desktop';
};

export const useResponsive = () => {
  const [viewportSize, setViewportSize] = useState<
    'mobile' | 'tablet' | 'desktop'
  >(getViewportSize());

  useEffect(() => {
    const handleResize = () => {
      setViewportSize(getViewportSize());
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return {
    viewportSize,
    isMobile: viewportSize === 'mobile',
    isTablet: viewportSize === 'tablet',
    isDesktop: viewportSize === 'desktop',
  };
};

export default mobileResponsiveStyles;
