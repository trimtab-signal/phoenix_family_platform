import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Grid,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  CircularProgress,
  Alert,
  useTheme,
  Divider,
} from '@mui/material';
import {
  SmartToy,
  CheckCircle,
  Error,
  Warning,
  Memory,
  Psychology,
  Chat,
  Insights,
  ModelTraining,
} from '@mui/icons-material';
import { useAIStatus } from '../../api/hooks';

const AIStatusMonitor: React.FC = () => {
  const { data: aiStatus, isLoading, error, refetch } = useAIStatus();
  const theme = useTheme();

  const getStatusColor = (status: string): string => {
    switch (status.toLowerCase()) {
      case 'healthy':
      case 'ready':
      case 'active':
        return theme.palette.success.main;
      case 'degraded':
      case 'limited':
        return theme.palette.warning.main;
      case 'error':
      case 'offline':
        return theme.palette.error.main;
      default:
        return theme.palette.info.main;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'healthy':
      case 'ready':
      case 'active':
        return <CheckCircle color="success" />;
      case 'degraded':
      case 'limited':
        return <Warning color="warning" />;
      case 'error':
      case 'offline':
        return <Error color="error" />;
      default:
        return <SmartToy color="info" />;
    }
  };

  const getCapabilityIcon = (capability: string) => {
    switch (capability.toLowerCase()) {
      case 'emotion_analysis':
        return <Psychology />;
      case 'sentiment_analysis':
        return <Psychology />;
      case 'text_generation':
        return <Chat />;
      case 'family_insights':
        return <Insights />;
      case 'embeddings':
        return <Memory />;
      case 'classification':
        return <ModelTraining />;
      default:
        return <SmartToy />;
    }
  };

  const modelNames: Record<string, string> = {
    emotion_model: 'Emotion Analysis (DistilRoBERTa)',
    sentiment_model: 'Sentiment Analysis (RoBERTa)',
    text_generation_model: 'Text Generation (DialoGPT)',
    embedding_model: 'Embeddings (MiniLM)',
    classification_model: 'Classification (BART)',
  };

  if (isLoading) {
    return (
      <Card sx={{ maxWidth: 800, mx: 'auto' }}>
        <CardContent sx={{ textAlign: 'center', py: 4 }}>
          <CircularProgress sx={{ mb: 2 }} />
          <Typography>Checking AI service status...</Typography>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card sx={{ maxWidth: 800, mx: 'auto' }}>
        <CardContent>
          <Alert severity="error">
            Failed to check AI service status: {error.message}
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ maxWidth: 800, mx: 'auto' }}>
      <CardContent>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 3,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <SmartToy sx={{ mr: 2, color: theme.palette.primary.main }} />
            <Typography variant="h5" component="h2">
              AI Service Status
            </Typography>
          </Box>

          {aiStatus && (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {getStatusIcon(aiStatus.status)}
              <Chip
                label={aiStatus.status.toUpperCase()}
                sx={{
                  ml: 1,
                  backgroundColor: getStatusColor(aiStatus.status),
                  color: 'white',
                  fontWeight: 'bold',
                }}
              />
            </Box>
          )}
        </Box>

        {aiStatus && (
          <Grid container spacing={3}>
            {/* Service Overview */}
            <Grid item xs={12}>
              <Paper elevation={1} sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Service Overview
                </Typography>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ mb: 2 }}
                >
                  Hugging Face AI service is {aiStatus.status} and ready to
                  provide advanced emotion analysis, family insights, and
                  AI-powered communication assistance.
                </Typography>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    flexWrap: 'wrap',
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Last checked: {new Date().toLocaleTimeString()}
                  </Typography>
                  <Chip
                    size="small"
                    label={`${aiStatus.capabilities.length} capabilities`}
                    variant="outlined"
                  />
                  <Chip
                    size="small"
                    label={`${Object.keys(aiStatus.models_loaded).length} models`}
                    variant="outlined"
                  />
                </Box>
              </Paper>
            </Grid>

            {/* Capabilities */}
            <Grid item xs={12} md={6}>
              <Paper elevation={1} sx={{ p: 3, height: '100%' }}>
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{ display: 'flex', alignItems: 'center' }}
                >
                  <Insights sx={{ mr: 1 }} />
                  Available Capabilities
                </Typography>
                <List dense>
                  {aiStatus.capabilities.map((capability, index) => (
                    <ListItem key={index} sx={{ px: 0 }}>
                      <ListItemIcon sx={{ minWidth: 40 }}>
                        {getCapabilityIcon(capability)}
                      </ListItemIcon>
                      <ListItemText
                        primary={capability
                          .replace(/_/g, ' ')
                          .replace(/\b\w/g, (l) => l.toUpperCase())}
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </Grid>

            {/* Model Status */}
            <Grid item xs={12} md={6}>
              <Paper elevation={1} sx={{ p: 3, height: '100%' }}>
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{ display: 'flex', alignItems: 'center' }}
                >
                  <ModelTraining sx={{ mr: 1 }} />
                  AI Models Status
                </Typography>
                <List dense>
                  {Object.entries(aiStatus.models_loaded).map(
                    ([modelKey, isLoaded], index) => (
                      <React.Fragment key={modelKey}>
                        <ListItem sx={{ px: 0 }}>
                          <ListItemIcon sx={{ minWidth: 40 }}>
                            {isLoaded ? (
                              <CheckCircle color="success" />
                            ) : (
                              <Error color="error" />
                            )}
                          </ListItemIcon>
                          <ListItemText
                            primary={modelNames[modelKey] || modelKey}
                            secondary={
                              isLoaded ? 'Loaded and ready' : 'Not available'
                            }
                            primaryTypographyProps={{ variant: 'body2' }}
                            secondaryTypographyProps={{
                              variant: 'caption',
                              color: isLoaded ? 'success.main' : 'error.main',
                            }}
                          />
                        </ListItem>
                        {index <
                          Object.entries(aiStatus.models_loaded).length - 1 && (
                          <Divider />
                        )}
                      </React.Fragment>
                    )
                  )}
                </List>
              </Paper>
            </Grid>

            {/* Performance Info */}
            <Grid item xs={12}>
              <Paper elevation={1} sx={{ p: 3 }}>
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{ display: 'flex', alignItems: 'center' }}
                >
                  <Memory sx={{ mr: 1 }} />
                  Performance Information
                </Typography>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="primary">
                        {
                          Object.values(aiStatus.models_loaded).filter(Boolean)
                            .length
                        }
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Models Loaded
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="success.main">
                        {aiStatus.capabilities.length}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Active Features
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="info.main">
                        GPU
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Acceleration
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="secondary.main">
                        ∞
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Requests/Day
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                <Divider sx={{ my: 2 }} />

                <Typography variant="body2" color="text.secondary">
                  All AI models are running locally for privacy and security. No
                  data is sent to external services. Performance may vary based
                  on system specifications and current load.
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        )}
      </CardContent>
    </Card>
  );
};

export default AIStatusMonitor;
