import React from 'react';
import {
  Container,
  Typography,
  Alert,
  Grid,
  Card,
  CardContent,
  Box,
  LinearProgress,
} from '@mui/material';
import { useAppStore } from '../store/appStore';
import { useUsers, useLearningInsights } from '../api/hooks';

export const MainContent: React.FC = () => {
  const compact = useAppStore((state) => state.compact);
  const dense = useAppStore((state) => state.dense);
  const isDense = compact || dense;
  const { data: users, isLoading: usersLoading } = useUsers();
  const { data: insights, isLoading: insightsLoading } = useLearningInsights();

  if (usersLoading || insightsLoading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Box sx={{ width: '100%' }}>
          <Typography variant="h4" align="center" gutterBottom>
            Loading your family platform...
          </Typography>
          <LinearProgress sx={{ mt: 2 }} />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: isDense ? 2 : 4 }}>
      <Typography
        variant={isDense ? 'h4' : 'h3'}
        align="center"
        gutterBottom
        sx={{
          background: 'linear-gradient(45deg, #bb86fc 30%, #03dac6 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 800,
        }}
      >
        🚀 Welcome to Your Modern Family Platform!
      </Typography>

      <Alert severity="success" sx={{ mb: isDense ? 2 : 3, borderRadius: 2 }}>
        <Typography variant="h6" gutterBottom>
          ✨ Modernization Complete!
        </Typography>
        Your family platform has been successfully modernized with TypeScript,
        modern state management, and enhanced theming. Enjoy the beautiful matte
        black interface and improved performance!
      </Alert>

      <Grid container spacing={isDense ? 2 : 3}>
        <Grid xs={12} md={6}>
          <Card elevation={2} sx={{ height: '100%' }}>
            <CardContent sx={{ p: isDense ? 1 : 1.5 }}>
              <Typography
                variant="h5"
                gutterBottom
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                🎯 Backend Modernization
              </Typography>
              <Typography variant="body1" sx={{ mb: compact ? 1.5 : 2 }}>
                ✅ FastAPI updated to latest version
                <br />
                ✅ Pydantic upgraded for enhanced validation
                <br />
                ✅ Security vulnerabilities resolved
                <br />
                ✅ All API endpoints validated
                <br />✅ Enhanced performance and stability
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid xs={12} md={6}>
          <Card elevation={2} sx={{ height: '100%' }}>
            <CardContent sx={{ p: isDense ? 1 : 1.5 }}>
              <Typography
                variant="h5"
                gutterBottom
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                ⚛️ Frontend Evolution
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>
                ✅ TypeScript conversion implemented
                <br />
                ✅ Component extraction started
                <br />
                ✅ Zustand state management active
                <br />
                ✅ TanStack Query for server state
                <br />✅ Enhanced matte black theme 🖤
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid xs={12} md={6}>
          <Card elevation={2} sx={{ height: '100%' }}>
            <CardContent sx={{ p: isDense ? 1 : 1.5 }}>
              <Typography
                variant="h5"
                gutterBottom
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                👥 Family Members
              </Typography>
              <Typography variant="body1">
                {users?.length
                  ? `Connected family members: ${users.length}`
                  : 'Ready to connect your family members'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid xs={12} md={6}>
          <Card elevation={2} sx={{ height: '100%' }}>
            <CardContent sx={{ p: isDense ? 1 : 1.5 }}>
              <Typography
                variant="h5"
                gutterBottom
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                🤖 AI Insights
              </Typography>
              <Typography variant="body1">
                {insights?.length
                  ? `AI insights available: ${insights.length}`
                  : 'AI learning from your family interactions'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid xs={12}>
          <Card
            elevation={1}
            sx={{
              background: (theme: any) =>
                theme.palette.mode === 'light'
                  ? 'linear-gradient(135deg, rgba(187, 134, 252, 0.06) 0%, rgba(3, 218, 198, 0.06) 100%)'
                  : undefined,
              border: (theme: any) =>
                `1px solid ${theme.palette.mode === 'light' ? 'rgba(187, 134, 252, 0.12)' : 'rgba(255,255,255,0.04)'}`,
            }}
          >
            <CardContent sx={{ p: isDense ? 1 : 1.5 }}>
              <Typography variant="h5" gutterBottom>
                🎨 Theme Customization
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>
                Your matte black theme is now active! You can switch between
                themes using the selector in the header:
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Typography
                  variant="body2"
                  sx={{
                    bgcolor: 'rgba(187, 134, 252, 0.2)',
                    px: 2,
                    py: 1,
                    borderRadius: 2,
                  }}
                >
                  ⚫ Matte Black (Default)
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    bgcolor: 'rgba(3, 218, 198, 0.2)',
                    px: 2,
                    py: 1,
                    borderRadius: 2,
                  }}
                >
                  🌙 Dark Mode
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    bgcolor: 'rgba(102, 126, 234, 0.2)',
                    px: 2,
                    py: 1,
                    borderRadius: 2,
                  }}
                >
                  🎨 Default Light
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};
