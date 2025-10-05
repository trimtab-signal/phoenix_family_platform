import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  Chip,
  Button,
  TextField,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  LinearProgress,
  useTheme,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
} from '@mui/material';
import {
  Insights,
  ExpandMore,
  TrendingUp,
  Warning,
  CheckCircle,
  Schedule,
  FamilyRestroom,
  Psychology,
  Refresh,
} from '@mui/icons-material';
import {
  useAIInsights,
  useTopEngagementActivities,
  useCommunicationAnalysis,
} from '../../api/hooks';

const FamilyInsightsDashboard: React.FC = () => {
  const [familyId, setFamilyId] = useState('');
  const [analysisRequested, setAnalysisRequested] = useState(false);
  const theme = useTheme();

  const {
    data: insights,
    isLoading: insightsLoading,
    error: insightsError,
    refetch: refetchInsights,
  } = useAIInsights();
  const {
    data: engagementData,
    isLoading: engagementLoading,
    error: engagementError,
    refetch: refetchEngagement,
  } = useTopEngagementActivities();
  const communicationAnalysis = useCommunicationAnalysis();

  const handleAnalyzeCommunication = () => {
    if (!familyId.trim()) return;
    setAnalysisRequested(true);
    communicationAnalysis.mutate({ family_id: familyId, days: 7 });
  };

  const getUrgencyColor = (urgency: string): string => {
    switch (urgency.toLowerCase()) {
      case 'high':
        return theme.palette.error.main;
      case 'medium':
        return theme.palette.warning.main;
      case 'low':
        return theme.palette.success.main;
      default:
        return theme.palette.info.main;
    }
  };

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency.toLowerCase()) {
      case 'high':
        return <Warning color="error" />;
      case 'medium':
        return <Schedule color="warning" />;
      case 'low':
        return <CheckCircle color="success" />;
      default:
        return <Insights color="info" />;
    }
  };

  const renderQualityMetric = (label: string, value: number, color: string) => (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="body2">{label}</Typography>
        <Typography variant="body2" color="text.secondary">
          {(value * 100).toFixed(0)}%
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={value * 100}
        sx={{
          height: 8,
          borderRadius: 1,
          backgroundColor: theme.palette.grey[200],
          '& .MuiLinearProgress-bar': {
            backgroundColor: color,
            borderRadius: 1,
          },
        }}
      />
    </Box>
  );

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 2 }}>
      {/* Header */}
      <Card sx={{ mb: 3 }}>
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
              <Insights sx={{ mr: 2, color: theme.palette.primary.main }} />
              <Typography variant="h4" component="h1">
                Family AI Insights Dashboard
              </Typography>
            </Box>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={() => {
                refetchInsights();
                refetchEngagement();
              }}
              disabled={insightsLoading || engagementLoading}
            >
              Refresh Insights
            </Button>
          </Box>

          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                variant="outlined"
                label="Family ID"
                placeholder="Enter your family ID to view AI insights"
                value={familyId}
                onChange={(e) => setFamilyId(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                fullWidth
                variant="contained"
                onClick={handleAnalyzeCommunication}
                disabled={!familyId.trim() || communicationAnalysis.isPending}
                sx={{ height: '56px' }}
              >
                {communicationAnalysis.isPending ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  'Analyze Communication'
                )}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Error Handling */}
      {(insightsError || engagementError) && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Error loading insights:{' '}
          {insightsError?.message || engagementError?.message}
        </Alert>
      )}

      {communicationAnalysis.error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Error analyzing communication: {communicationAnalysis.error.message}
        </Alert>
      )}

      {/* Loading State */}
      {(insightsLoading || engagementLoading) && (
        <Card sx={{ mb: 3 }}>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <CircularProgress sx={{ mb: 2 }} />
            <Typography>Loading AI insights...</Typography>
          </CardContent>
        </Card>
      )}

      {/* AI Insights */}
      {insights &&
        insights.positive_communication_trends &&
        insights.positive_communication_trends.length > 0 && (
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography
                variant="h5"
                gutterBottom
                sx={{ display: 'flex', alignItems: 'center' }}
              >
                <Psychology sx={{ mr: 1 }} />
                Positive Communication Trends (
                {insights.positive_communication_trends.length})
              </Typography>

              <Grid container spacing={2}>
                {insights.positive_communication_trends.map((trend, index) => (
                  <Grid item xs={12} md={6} lg={4} key={index}>
                    <Paper
                      elevation={2}
                      sx={{
                        p: 3,
                        height: '100%',
                        borderRadius: 2,
                        background: `linear-gradient(135deg, ${theme.palette.primary.light}15, ${theme.palette.secondary.light}15)`,
                        border: `1px solid ${theme.palette.primary.light}30`,
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          mb: 2,
                        }}
                      >
                        <Chip
                          label={trend.type.replace('_', ' ').toUpperCase()}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                        <Chip
                          label={`${(trend.confidence * 100).toFixed(0)}%`}
                          size="small"
                          color="success"
                          sx={{ backgroundColor: theme.palette.success.light }}
                        />
                      </Box>

                      <Typography
                        variant="h6"
                        gutterBottom
                        sx={{ color: theme.palette.primary.main }}
                      >
                        {trend.title}
                      </Typography>

                      <Typography
                        variant="body1"
                        sx={{ mb: 2, lineHeight: 1.6 }}
                      >
                        {trend.description}
                      </Typography>

                      <Typography
                        variant="body2"
                        sx={{
                          fontStyle: 'italic',
                          color: theme.palette.text.secondary,
                          borderLeft: `3px solid ${theme.palette.secondary.main}`,
                          pl: 2,
                          py: 1,
                          backgroundColor: theme.palette.secondary.light + '10',
                        }}
                      >
                        💡 {trend.insight}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        )}

      {/* Top Engagement Activities */}
      {engagementData &&
        engagementData.top_engagement_activities &&
        engagementData.top_engagement_activities.length > 0 && (
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography
                variant="h5"
                gutterBottom
                sx={{ display: 'flex', alignItems: 'center' }}
              >
                <TrendingUp sx={{ mr: 1 }} />
                Top Engagement Activities (
                {engagementData.top_engagement_activities.length})
              </Typography>

              <Grid container spacing={2}>
                {engagementData.top_engagement_activities.map(
                  (activity, index) => (
                    <Grid item xs={12} md={6} key={index}>
                      <Paper
                        elevation={2}
                        sx={{
                          p: 3,
                          borderRadius: 2,
                          background: `linear-gradient(135deg, ${theme.palette.success.light}15, ${theme.palette.info.light}15)`,
                          border: `1px solid ${theme.palette.success.light}30`,
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            mb: 2,
                          }}
                        >
                          <Typography
                            variant="h6"
                            sx={{ color: theme.palette.success.main }}
                          >
                            {activity.activity}
                          </Typography>
                          <Chip
                            label={`Score: ${activity.engagement_score.toFixed(1)}`}
                            size="small"
                            color="success"
                          />
                        </Box>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 1 }}
                        >
                          {activity.description}
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                          <Chip
                            label={`${activity.total_sessions} sessions`}
                            size="small"
                            variant="outlined"
                          />
                          <Chip
                            label={activity.peak_time}
                            size="small"
                            variant="outlined"
                            color="info"
                          />
                        </Box>

                        <Typography
                          variant="body2"
                          sx={{
                            fontStyle: 'italic',
                            color: theme.palette.text.secondary,
                            borderLeft: `3px solid ${theme.palette.info.main}`,
                            pl: 2,
                            py: 1,
                            backgroundColor: theme.palette.info.light + '10',
                          }}
                        >
                          🎯 {activity.insight}
                        </Typography>
                      </Paper>
                    </Grid>
                  )
                )}
              </Grid>
            </CardContent>
          </Card>
        )}

      {/* Family Insights */}
      {engagementData &&
        engagementData.family_insights &&
        engagementData.family_insights.length > 0 && (
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography
                variant="h5"
                gutterBottom
                sx={{ display: 'flex', alignItems: 'center' }}
              >
                <FamilyRestroom sx={{ mr: 1 }} />
                Family Well-being Insights
              </Typography>

              <Grid container spacing={2}>
                {engagementData.family_insights.map((insight, index) => (
                  <Grid item xs={12} md={6} key={index}>
                    <Paper
                      elevation={1}
                      sx={{
                        p: 3,
                        borderRadius: 2,
                        background: `linear-gradient(135deg, ${theme.palette.warning.light}10, ${theme.palette.primary.light}10)`,
                        border: `1px solid ${theme.palette.warning.light}30`,
                      }}
                    >
                      <Typography
                        variant="h6"
                        gutterBottom
                        sx={{ color: theme.palette.primary.main }}
                      >
                        {insight.title}
                      </Typography>

                      <Typography
                        variant="body1"
                        sx={{ mb: 2, lineHeight: 1.6 }}
                      >
                        {insight.description}
                      </Typography>

                      <Typography
                        variant="body2"
                        sx={{
                          fontStyle: 'italic',
                          color: theme.palette.text.secondary,
                          borderLeft: `3px solid ${theme.palette.warning.main}`,
                          pl: 2,
                          py: 1,
                          backgroundColor: theme.palette.warning.light + '10',
                        }}
                      >
                        🌟 {insight.insight}
                      </Typography>

                      <Box
                        sx={{
                          mt: 2,
                          display: 'flex',
                          justifyContent: 'flex-end',
                        }}
                      >
                        <Chip
                          label={`Confidence: ${(insight.confidence * 100).toFixed(0)}%`}
                          size="small"
                          color="warning"
                        />
                      </Box>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        )}

      {/* Communication Analysis Results */}
      {communicationAnalysis.data && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography
              variant="h5"
              gutterBottom
              sx={{ display: 'flex', alignItems: 'center' }}
            >
              <TrendingUp sx={{ mr: 1 }} />
              Communication Analysis (Last 7 Days)
            </Typography>

            <Grid container spacing={3}>
              {/* Overall Sentiment */}
              <Grid item xs={12} md={4}>
                <Paper elevation={1} sx={{ p: 3, textAlign: 'center' }}>
                  <Typography variant="h6" gutterBottom>
                    Overall Sentiment
                  </Typography>
                  <Typography variant="h3" color="primary">
                    {(
                      communicationAnalysis.data.overall_sentiment.average * 100
                    ).toFixed(0)}
                    %
                  </Typography>
                  <Chip
                    label={communicationAnalysis.data.overall_sentiment.trend}
                    color={
                      communicationAnalysis.data.overall_sentiment.trend ===
                      'improving'
                        ? 'success'
                        : 'warning'
                    }
                    sx={{ mt: 1 }}
                  />
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 1 }}
                  >
                    Volatility:{' '}
                    {(
                      communicationAnalysis.data.overall_sentiment.volatility *
                      100
                    ).toFixed(0)}
                    %
                  </Typography>
                </Paper>
              </Grid>

              {/* Quality Metrics */}
              <Grid item xs={12} md={8}>
                <Paper elevation={1} sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Communication Quality Metrics
                  </Typography>
                  {renderQualityMetric(
                    'Responsiveness',
                    communicationAnalysis.data.quality_metrics.responsiveness,
                    theme.palette.primary.main
                  )}
                  {renderQualityMetric(
                    'Empathy Level',
                    communicationAnalysis.data.quality_metrics.empathy_level,
                    theme.palette.secondary.main
                  )}
                  {renderQualityMetric(
                    'Conflict Resolution',
                    communicationAnalysis.data.quality_metrics
                      .conflict_resolution,
                    theme.palette.success.main
                  )}
                  {renderQualityMetric(
                    'Emotional Support',
                    communicationAnalysis.data.quality_metrics
                      .emotional_support,
                    theme.palette.info.main
                  )}
                  {renderQualityMetric(
                    'Clarity',
                    communicationAnalysis.data.quality_metrics.clarity,
                    theme.palette.warning.main
                  )}
                </Paper>
              </Grid>

              {/* AI Insights */}
              <Grid item xs={12}>
                <Paper elevation={1} sx={{ p: 3 }}>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ display: 'flex', alignItems: 'center' }}
                  >
                    <FamilyRestroom sx={{ mr: 1 }} />
                    AI Communication Insights
                  </Typography>
                  <List>
                    {communicationAnalysis.data.ai_insights.map(
                      (insight, index) => (
                        <React.Fragment key={index}>
                          <ListItem sx={{ px: 0 }}>
                            <ListItemText
                              primary={insight}
                              primaryTypographyProps={{ variant: 'body1' }}
                            />
                          </ListItem>
                          {index <
                            communicationAnalysis.data.ai_insights.length -
                              1 && <Divider />}
                        </React.Fragment>
                      )
                    )}
                  </List>
                </Paper>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!insightsLoading &&
        !engagementLoading &&
        (!insights?.positive_communication_trends ||
          insights.positive_communication_trends.length === 0) &&
        (!engagementData?.top_engagement_activities ||
          engagementData.top_engagement_activities.length === 0) &&
        !communicationAnalysis.data && (
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 6 }}>
              <Insights
                sx={{ fontSize: 64, color: theme.palette.grey[400], mb: 2 }}
              />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No insights available yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Start using the family platform to generate AI insights about
                communication patterns and family dynamics.
              </Typography>
              <Button variant="contained" onClick={handleAnalyzeCommunication}>
                Generate First Analysis
              </Button>
            </CardContent>
          </Card>
        )}

      {/* Getting Started */}
      {!familyId && (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <FamilyRestroom
              sx={{ fontSize: 64, color: theme.palette.primary.main, mb: 2 }}
            />
            <Typography variant="h5" gutterBottom>
              Welcome to AI Family Insights
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ mb: 3, maxWidth: 600, mx: 'auto' }}
            >
              Get personalized AI insights about your family's communication
              patterns, emotional well-being, and relationship dynamics. Enter
              your family ID above to get started.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              The AI analyzes your family's interactions to provide helpful
              suggestions and insights while maintaining privacy and security.
            </Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default FamilyInsightsDashboard;
