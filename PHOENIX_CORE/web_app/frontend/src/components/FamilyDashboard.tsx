import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Alert,
  LinearProgress,
  Chip,
  useTheme,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import { useAppStore } from '../store/appStore';
import {
  Dashboard,
  TrendingUp,
  Notifications,
  CalendarToday,
  Psychology,
  AttachMoney,
  Group,
  Star,
} from '@mui/icons-material';
import { useUsers, useLearningInsights, useTemperatures } from '../api/hooks';

const FamilyDashboard: React.FC = () => {
  const theme = useTheme();
  const compact = useAppStore((state) => state.compact);
  const { data: users = [], isLoading: usersLoading } = useUsers();
  const { data: insights = [], isLoading: insightsLoading } =
    useLearningInsights();
  const { data: temperatures = [], isLoading: temperaturesLoading } =
    useTemperatures();

  const getQuickStats = () => {
    const recentTemperatures = temperatures.slice(0, 5);
    const avgTemperature =
      recentTemperatures.length > 0
        ? recentTemperatures.reduce((sum, temp) => {
            const tempLevel = temp.temperature_level || temp.temperature || 0;
            return sum + tempLevel;
          }, 0) / recentTemperatures.length
        : 0;

    return {
      familyMembers: users.length,
      recentInsights: insights.length,
      avgTemperature: avgTemperature.toFixed(1),
      temperatureStatus:
        avgTemperature > 7 ? 'Warm' : avgTemperature < 4 ? 'Cool' : 'Neutral',
    };
  };

  const getTemperatureColor = (avgTemp: number) => {
    if (avgTemp > 7) return theme.palette.success.main;
    if (avgTemp < 4) return theme.palette.error.main;
    return theme.palette.warning.main;
  };

  if (usersLoading || insightsLoading || temperaturesLoading) {
    return (
      <Box sx={{ p: compact ? 1.5 : 3 }}>
        <Typography variant={compact ? 'h5' : 'h4'} gutterBottom>
          Loading Dashboard...
        </Typography>
        <LinearProgress />
      </Box>
    );
  }

  const stats = getQuickStats();

  return (
    <Box sx={{ p: compact ? 1.5 : 3, maxWidth: 1200, mx: 'auto' }}>
      <Typography
        variant={compact ? 'h5' : 'h4'}
        gutterBottom
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          mb: compact ? 2 : 3,
        }}
      >
        <Dashboard sx={{ color: theme.palette.primary.main }} />
        Family Dashboard
      </Typography>

      {/* Welcome Alert */}
      <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
        <Typography variant="h6" gutterBottom>
          Welcome to Your Phoenix Family Platform! 🚀
        </Typography>
        <Typography variant="body2">
          Your modern family management hub with AI insights, real-time
          communication, and comprehensive tracking.
        </Typography>
      </Alert>

      <Grid container spacing={compact ? 2 : 3}>
        {/* Quick Stats */}
        <Grid xs={12} md={3} component="div">
          <Card elevation={4} sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Group
                sx={{
                  fontSize: compact ? 28 : 40,
                  color: theme.palette.primary.main,
                  mb: compact ? 0.5 : 1,
                }}
              />
              <Typography
                variant={compact ? 'h5' : 'h4'}
                color="primary"
                gutterBottom
              >
                {stats.familyMembers}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Family Members
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid xs={12} md={3} component="div">
          <Card elevation={4} sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Psychology
                sx={{
                  fontSize: 40,
                  color: theme.palette.secondary.main,
                  mb: 1,
                }}
              />
              <Typography variant="h4" color="secondary" gutterBottom>
                {stats.recentInsights}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                AI Insights
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid xs={12} md={3} component="div">
          <Card elevation={4} sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <TrendingUp
                sx={{
                  fontSize: 40,
                  color: getTemperatureColor(parseFloat(stats.avgTemperature)),
                  mb: 1,
                }}
              />
              <Typography
                variant="h4"
                sx={{
                  color: getTemperatureColor(parseFloat(stats.avgTemperature)),
                }}
                gutterBottom
              >
                {stats.avgTemperature}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Avg Temperature
              </Typography>
              <Chip
                label={stats.temperatureStatus}
                size="small"
                sx={{
                  mt: 0.5,
                  backgroundColor: getTemperatureColor(
                    parseFloat(stats.avgTemperature)
                  ),
                  color: 'white',
                }}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid xs={12} md={3} component="div">
          <Card elevation={4} sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Star
                sx={{ fontSize: 40, color: theme.palette.warning.main, mb: 1 }}
              />
              <Typography variant="h4" color="warning.main" gutterBottom>
                Pro
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Platform Status
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid xs={12} md={6} component="div">
          <Card elevation={4} sx={{ height: '100%' }}>
            <CardContent sx={{ p: compact ? 1.5 : undefined }}>
              <Typography
                variant="h6"
                gutterBottom
                sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <Dashboard /> Quick Actions
              </Typography>
              <Grid container spacing={compact ? 1 : 2}>
                <Grid xs={6} component="div">
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<AttachMoney />}
                    sx={{ py: compact ? 1 : 1.5 }}
                  >
                    Add Expense
                  </Button>
                </Grid>
                <Grid xs={6} component="div">
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Psychology />}
                    sx={{ py: 1.5 }}
                  >
                    Log Emotion
                  </Button>
                </Grid>
                <Grid xs={6} component="div">
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<CalendarToday />}
                    sx={{ py: 1.5 }}
                  >
                    Schedule Event
                  </Button>
                </Grid>
                <Grid xs={6} component="div">
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Notifications />}
                    sx={{ py: 1.5 }}
                  >
                    Send Message
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity */}
        <Grid xs={12} md={6} component="div">
          <Card elevation={4} sx={{ height: '100%' }}>
            <CardContent sx={{ p: compact ? 1.5 : undefined }}>
              <Typography
                variant="h6"
                gutterBottom
                sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <TrendingUp /> Recent Activity
              </Typography>

              {temperatures.length > 0 ? (
                <List>
                  {temperatures.slice(0, 4).map((temp, index) => {
                    const tempLevel =
                      temp.temperature_level || temp.temperature || 5;
                    const userDisplay =
                      temp.member1 && temp.member2
                        ? `${temp.member1} → ${temp.member2}`
                        : `User ${temp.user_a_id || 'A'} → User ${temp.user_b_id || 'B'}`;

                    return (
                      <ListItem
                        key={index}
                        sx={{ px: 0, py: compact ? 0.5 : undefined }}
                      >
                        <ListItemIcon>
                          <TrendingUp
                            sx={{
                              color: getTemperatureColor(tempLevel),
                              fontSize: compact ? 18 : undefined,
                            }}
                          />
                        </ListItemIcon>
                        <ListItemText
                          primary={userDisplay}
                          secondary={
                            <Box>
                              <Typography
                                variant="body2"
                                component="span"
                                sx={{ fontSize: compact ? 12 : undefined }}
                              >
                                Temperature: {tempLevel}
                              </Typography>
                              {(temp.reason ||
                                temp.interaction_description) && (
                                <Typography
                                  variant="caption"
                                  display="block"
                                  color="text.secondary"
                                >
                                  {temp.reason || temp.interaction_description}
                                </Typography>
                              )}
                            </Box>
                          }
                        />
                      </ListItem>
                    );
                  })}
                </List>
              ) : (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  textAlign="center"
                  sx={{ py: 4 }}
                >
                  No recent activity. Start using the platform to see updates
                  here!
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Feature Highlights */}
        <Grid xs={12} component="div">
          <Card
            elevation={4}
            sx={{
              background: `linear-gradient(135deg, ${theme.palette.primary.main}15 0%, ${theme.palette.secondary.main}15 100%)`,
              border: `1px solid ${theme.palette.primary.main}30`,
            }}
          >
            <CardContent>
              <Typography variant="h6" gutterBottom>
                🎯 Platform Features
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3} component="div">
                  <Paper sx={{ p: 2, textAlign: 'center', height: '100%' }}>
                    <Psychology
                      sx={{
                        fontSize: 32,
                        color: theme.palette.primary.main,
                        mb: 1,
                      }}
                    />
                    <Typography variant="subtitle2" gutterBottom>
                      Emotion Tracking
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Track and analyze family emotions with AI insights
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={6} md={3} component="div">
                  <Paper sx={{ p: 2, textAlign: 'center', height: '100%' }}>
                    <AttachMoney
                      sx={{
                        fontSize: 32,
                        color: theme.palette.success.main,
                        mb: 1,
                      }}
                    />
                    <Typography variant="subtitle2" gutterBottom>
                      Expense Management
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Track family expenses with budget monitoring
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={6} md={3} component="div">
                  <Paper sx={{ p: 2, textAlign: 'center', height: '100%' }}>
                    <Notifications
                      sx={{
                        fontSize: 32,
                        color: theme.palette.info.main,
                        mb: 1,
                      }}
                    />
                    <Typography variant="subtitle2" gutterBottom>
                      Real-time Messaging
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Instant family communication with status updates
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={6} md={3} component="div">
                  <Paper sx={{ p: 2, textAlign: 'center', height: '100%' }}>
                    <Star
                      sx={{
                        fontSize: 32,
                        color: theme.palette.warning.main,
                        mb: 1,
                      }}
                    />
                    <Typography variant="subtitle2" gutterBottom>
                      AI-Powered Insights
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Smart recommendations and pattern analysis
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default FamilyDashboard;
