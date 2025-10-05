import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Alert,
  Grid,
  Chip,
  CircularProgress,
  LinearProgress,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Tooltip,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Psychology,
  AutoAwesome,
  TrendingUp,
  Lightbulb,
  ExpandMore,
  Refresh,
  Analytics,
  Favorite,
  Warning,
  Info,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

interface EmotionAnalysis {
  text: string;
  primary_emotion: string;
  emotion_scores: { [key: string]: number };
  sentiment_score: number;
  confidence: number;
  detected_issues: string[];
  suggestions: string[];
  timestamp: string;
}

interface FamilyInsight {
  insight_type: string;
  content: string;
  priority: number;
  family_members: string[];
  actionable_steps: string[];
  emotional_impact: number;
}

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const AIEmotionAnalyzer: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const queryClient = useQueryClient();

  // Emotion colors mapping
  const emotionColors: { [key: string]: string } = {
    happy: '#4caf50',
    sad: '#2196f3',
    angry: '#f44336',
    fear: '#9c27b0',
    surprise: '#ff9800',
    disgust: '#795548',
    neutral: '#9e9e9e',
    joy: '#4caf50',
    love: '#e91e63',
    excitement: '#ff5722',
    calm: '#00bcd4',
    anxiety: '#ffc107',
    stress: '#ff5722',
    content: '#8bc34a',
  };

  // Get emotion color
  const getEmotionColor = (emotion: string): string => {
    return emotionColors[emotion.toLowerCase()] || '#9e9e9e';
  };

  // Analyze emotion mutation
  const analyzeEmotionMutation = useMutation({
    mutationFn: async (text: string) => {
      setIsAnalyzing(true);
      const response = await axios.post(`${API_BASE_URL}/ai/analyze-emotion`, {
        text,
      });
      return response.data;
    },
    onSuccess: (data) => {
      console.log('🧠 Emotion analysis result:', data);
      setIsAnalyzing(false);
      // Refresh insights after analysis
      queryClient.invalidateQueries({ queryKey: ['family-insights'] });
    },
    onError: (error) => {
      console.error('❌ Emotion analysis failed:', error);
      setIsAnalyzing(false);
    },
  });

  // Fetch family insights
  const { data: familyInsights = [], isLoading: insightsLoading } = useQuery<
    FamilyInsight[]
  >({
    queryKey: ['family-insights'],
    queryFn: async () => {
      const response = await axios.get(`${API_BASE_URL}/ai/family-insights`);
      return response.data.insights || [];
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Handle emotion analysis
  const handleAnalyze = () => {
    if (inputText.trim()) {
      analyzeEmotionMutation.mutate(inputText.trim());
    }
  };

  // Get latest emotion analysis
  const latestAnalysis = analyzeEmotionMutation.data?.analysis as
    | EmotionAnalysis
    | undefined;

  return (
    <Box sx={{ p: 2, maxWidth: 1000, mx: 'auto' }}>
      <Typography
        variant="h4"
        gutterBottom
        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
      >
        <Psychology sx={{ color: 'primary.main' }} />
        AI Emotion Analysis
        <Chip
          label="Powered by Hugging Face"
          size="small"
          color="primary"
          variant="outlined"
        />
      </Typography>

      {/* Input Section */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            💭 Analyze Your Message
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Type your message, feeling, or situation..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                variant="outlined"
                placeholder="e.g., 'I had a great day with my family at the park!' or 'Feeling overwhelmed with work and home responsibilities...'"
              />
            </Grid>
            <Grid item xs={12}>
              <Button
                variant="contained"
                onClick={handleAnalyze}
                disabled={!inputText.trim() || isAnalyzing}
                startIcon={
                  isAnalyzing ? <CircularProgress size={20} /> : <AutoAwesome />
                }
                size="large"
              >
                {isAnalyzing ? 'Analyzing...' : 'Analyze Emotion'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {latestAnalysis && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography
              variant="h6"
              gutterBottom
              sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
            >
              <Analytics />
              Analysis Results
              <Chip
                label={`${Math.round(latestAnalysis.confidence * 100)}% confident`}
                size="small"
                color="success"
              />
            </Typography>

            {/* Primary Emotion */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle1" gutterBottom>
                Primary Emotion
              </Typography>
              <Chip
                label={latestAnalysis.primary_emotion}
                sx={{
                  bgcolor: getEmotionColor(latestAnalysis.primary_emotion),
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '1rem',
                  height: 40,
                }}
              />
            </Box>

            {/* Sentiment Score */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle1" gutterBottom>
                Sentiment Analysis
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <LinearProgress
                  variant="determinate"
                  value={((latestAnalysis.sentiment_score + 1) / 2) * 100}
                  sx={{
                    flexGrow: 1,
                    height: 10,
                    borderRadius: 5,
                    bgcolor: 'grey.300',
                    '& .MuiLinearProgress-bar': {
                      bgcolor:
                        latestAnalysis.sentiment_score > 0
                          ? '#4caf50'
                          : '#f44336',
                    },
                  }}
                />
                <Typography variant="body2" fontWeight={600}>
                  {latestAnalysis.sentiment_score > 0.3
                    ? 'Positive'
                    : latestAnalysis.sentiment_score < -0.3
                      ? 'Negative'
                      : 'Neutral'}
                </Typography>
              </Box>
            </Box>

            {/* Emotion Breakdown */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle1" gutterBottom>
                Emotion Breakdown
              </Typography>
              <Grid container spacing={1}>
                {Object.entries(latestAnalysis.emotion_scores)
                  .sort(([, a], [, b]) => b - a)
                  .slice(0, 6)
                  .map(([emotion, score]) => (
                    <Grid item key={emotion}>
                      <Tooltip title={`${Math.round(score * 100)}% ${emotion}`}>
                        <Chip
                          label={`${emotion} ${Math.round(score * 100)}%`}
                          size="small"
                          sx={{
                            bgcolor: getEmotionColor(emotion),
                            color: 'white',
                            opacity: 0.7 + score * 0.3,
                          }}
                        />
                      </Tooltip>
                    </Grid>
                  ))}
              </Grid>
            </Box>

            {/* Detected Issues */}
            {latestAnalysis.detected_issues &&
              latestAnalysis.detected_issues.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Typography
                    variant="subtitle1"
                    gutterBottom
                    sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                  >
                    <Warning color="warning" />
                    Detected Concerns
                  </Typography>
                  <List dense>
                    {latestAnalysis.detected_issues.map((issue, index) => (
                      <ListItem key={index}>
                        <ListItemAvatar>
                          <Avatar
                            sx={{
                              bgcolor: 'warning.main',
                              width: 24,
                              height: 24,
                            }}
                          >
                            <Warning sx={{ fontSize: 16 }} />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText primary={issue} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}

            {/* AI Suggestions */}
            {latestAnalysis.suggestions &&
              latestAnalysis.suggestions.length > 0 && (
                <Box>
                  <Typography
                    variant="subtitle1"
                    gutterBottom
                    sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                  >
                    <Lightbulb color="primary" />
                    AI Suggestions
                  </Typography>
                  <List dense>
                    {latestAnalysis.suggestions.map((suggestion, index) => (
                      <ListItem key={index}>
                        <ListItemAvatar>
                          <Avatar
                            sx={{
                              bgcolor: 'primary.main',
                              width: 24,
                              height: 24,
                            }}
                          >
                            <Lightbulb sx={{ fontSize: 16 }} />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText primary={suggestion} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}
          </CardContent>
        </Card>
      )}

      {/* Family Insights */}
      <Card>
        <CardContent>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 2,
            }}
          >
            <Typography
              variant="h6"
              sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
            >
              <TrendingUp />
              Family Insights
              <Chip label={`${familyInsights.length} insights`} size="small" />
            </Typography>
            <IconButton
              onClick={() =>
                queryClient.invalidateQueries({ queryKey: ['family-insights'] })
              }
              disabled={insightsLoading}
            >
              <Refresh />
            </IconButton>
          </Box>

          {insightsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <CircularProgress />
            </Box>
          ) : familyInsights.length === 0 ? (
            <Alert severity="info" sx={{ mb: 2 }}>
              No family insights available yet. Start by analyzing some messages
              to generate personalized insights!
            </Alert>
          ) : (
            <Box>
              {familyInsights.map((insight, index) => (
                <Accordion key={index} sx={{ mb: 1 }}>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        width: '100%',
                      }}
                    >
                      <Avatar
                        sx={{
                          bgcolor:
                            insight.priority > 7
                              ? 'error.main'
                              : insight.priority > 4
                                ? 'warning.main'
                                : 'info.main',
                          width: 32,
                          height: 32,
                        }}
                      >
                        {insight.priority > 7 ? (
                          <Warning />
                        ) : insight.priority > 4 ? (
                          <Info />
                        ) : (
                          <Favorite />
                        )}
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="subtitle2">
                          {insight.insight_type}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {insight.family_members.join(', ')} • Priority:{' '}
                          {insight.priority}/10
                        </Typography>
                      </Box>
                      <Chip
                        label={`Impact: ${Math.round(insight.emotional_impact * 100)}%`}
                        size="small"
                        color={
                          insight.emotional_impact > 0.7
                            ? 'error'
                            : insight.emotional_impact > 0.4
                              ? 'warning'
                              : 'success'
                        }
                      />
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {insight.content}
                    </Typography>
                    {insight.actionable_steps.length > 0 && (
                      <Box>
                        <Typography variant="subtitle2" gutterBottom>
                          💡 Recommended Actions:
                        </Typography>
                        <List dense>
                          {insight.actionable_steps.map((step, stepIndex) => (
                            <ListItem key={stepIndex} sx={{ py: 0.5 }}>
                              <ListItemText
                                primary={step}
                                primaryTypographyProps={{ variant: 'body2' }}
                              />
                            </ListItem>
                          ))}
                        </List>
                      </Box>
                    )}
                  </AccordionDetails>
                </Accordion>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default AIEmotionAnalyzer;
