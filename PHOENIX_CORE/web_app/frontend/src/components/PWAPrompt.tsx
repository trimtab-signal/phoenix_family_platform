import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
  IconButton,
  Chip,
  Grid,
  Tooltip,
} from '@mui/material';
import {
  GetApp,
  Smartphone,
  Computer,
  Wifi,
  WifiOff,
  Notifications,
  Share,
  Close,
} from '@mui/icons-material';
import usePWA from '../hooks/usePWA';

interface PWAPromptProps {
  onClose?: () => void;
  compact?: boolean;
}

const PWAPrompt: React.FC<PWAPromptProps> = ({ onClose, compact = false }) => {
  const {
    isInstallable,
    isInstalled,
    isOnline,
    installPWA,
    requestNotificationPermission,
    shareContent,
    getDeviceCapabilities,
  } = usePWA();

  const capabilities = getDeviceCapabilities();

  if (!isInstallable || isInstalled) {
    return null;
  }

  const handleInstall = async () => {
    await installPWA();
    onClose?.();
  };

  const handleEnableNotifications = async () => {
    await requestNotificationPermission();
  };

  const handleShare = async () => {
    await shareContent({
      title: 'Family Platform - Try it!',
      text: 'Check out this amazing family communication platform!',
      url: window.location.href,
    });
  };

  if (compact) {
    return (
      <Alert
        severity="info"
        action={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              color="inherit"
              size="small"
              onClick={handleInstall}
              startIcon={<GetApp />}
            >
              Install
            </Button>
            {onClose && (
              <IconButton color="inherit" size="small" onClick={onClose}>
                <Close />
              </IconButton>
            )}
          </Box>
        }
      >
        Install Family Platform for easy access and offline use!
      </Alert>
    );
  }

  return (
    <Card
      sx={{
        mb: 2,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
      }}
    >
      <CardContent>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: 2,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            📱 Install Family Platform
          </Typography>
          {onClose && (
            <IconButton size="small" onClick={onClose} sx={{ color: 'white' }}>
              <Close />
            </IconButton>
          )}
        </Box>

        <Typography variant="body2" sx={{ mb: 3, opacity: 0.9 }}>
          Get the full family experience! Install our app for instant access,
          offline messaging, and real-time notifications.
        </Typography>

        {/* Features */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Wifi sx={{ fontSize: 20 }} />
              <Typography variant="caption">
                {isOnline ? 'Online' : 'Offline'} Ready
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Notifications sx={{ fontSize: 20 }} />
              <Typography variant="caption">Push Notifications</Typography>
            </Box>
          </Grid>
          <Grid item xs={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {capabilities.isMobile ? (
                <Smartphone sx={{ fontSize: 20 }} />
              ) : (
                <Computer sx={{ fontSize: 20 }} />
              )}
              <Typography variant="caption">
                {capabilities.isMobile ? 'Mobile' : 'Desktop'} Optimized
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Share sx={{ fontSize: 20 }} />
              <Typography variant="caption">Easy Sharing</Typography>
            </Box>
          </Grid>
        </Grid>

        {/* Capabilities */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
          {capabilities.hasServiceWorker && (
            <Chip
              label="Offline Support"
              size="small"
              sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
            />
          )}
          {capabilities.hasNotifications && (
            <Chip
              label="Notifications"
              size="small"
              sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
            />
          )}
          {capabilities.hasWebShare && (
            <Chip
              label="Native Sharing"
              size="small"
              sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
            />
          )}
          {capabilities.hasBackgroundSync && (
            <Chip
              label="Background Sync"
              size="small"
              sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
            />
          )}
        </Box>

        {/* Actions */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            onClick={handleInstall}
            startIcon={<GetApp />}
            sx={{
              bgcolor: 'white',
              color: 'primary.main',
              fontWeight: 600,
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.9)',
              },
            }}
          >
            Install App
          </Button>

          {capabilities.hasNotifications && (
            <Tooltip title="Enable notifications for family updates">
              <Button
                variant="outlined"
                onClick={handleEnableNotifications}
                startIcon={<Notifications />}
                sx={{
                  borderColor: 'white',
                  color: 'white',
                  '&:hover': {
                    borderColor: 'white',
                    bgcolor: 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                Enable Alerts
              </Button>
            </Tooltip>
          )}

          {capabilities.hasWebShare && (
            <Tooltip title="Share with family members">
              <Button
                variant="outlined"
                onClick={handleShare}
                startIcon={<Share />}
                sx={{
                  borderColor: 'white',
                  color: 'white',
                  '&:hover': {
                    borderColor: 'white',
                    bgcolor: 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                Share App
              </Button>
            </Tooltip>
          )}
        </Box>

        {/* Installation hint */}
        <Typography
          variant="caption"
          sx={{ mt: 2, display: 'block', opacity: 0.8 }}
        >
          💡{' '}
          {capabilities.isMobile
            ? 'Tap "Install" and add to your home screen for the best experience!'
            : 'Install for quick access from your desktop or taskbar!'}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default PWAPrompt;
