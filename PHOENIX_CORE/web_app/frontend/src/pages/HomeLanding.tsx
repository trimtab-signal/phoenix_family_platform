import React from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';

const HomeLanding: React.FC = () => {
  return (
    <Box
      sx={{
        p: 4,
        display: 'flex',
        gap: 24,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
      }}
    >
      <Paper
        elevation={8}
        sx={{ p: 4, maxWidth: 900, width: '100%', textAlign: 'center' }}
      >
        <Typography variant="h3" sx={{ fontWeight: 800, mb: 2 }}>
          Phoenix Family Platform
        </Typography>
        <Typography variant="h6" sx={{ mb: 3 }}>
          A privacy-first family wellbeing platform that helps families
          communicate, connect, and grow together — with smart, gentle AI
          assistance that respects boundaries.
        </Typography>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Button
            variant="contained"
            color="primary"
            href="/"
            onClick={() => (window.location.href = '/')}
          >
            Launch Demo
          </Button>
          <Button variant="outlined" color="primary" href="/settings/consent">
            Settings
          </Button>
        </div>
      </Paper>
      <Typography variant="body2">
        Built for families. Built to make people kinder.
      </Typography>
    </Box>
  );
};

export default HomeLanding;
