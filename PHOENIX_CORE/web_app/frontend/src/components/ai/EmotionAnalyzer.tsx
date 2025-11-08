import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Chip,
  CircularProgress,
  Alert,
  Grid,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Paper,
  useTheme,
} from '@mui/material';
import { Psychology, TrendingUp, Recommend } from '@mui/icons-material';
import { useEmotionAnalysis, type EmotionAnalysis } from '../../api/hooks';

const EmotionAnalyzer: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [familyId, setFamilyId] = useState('');
  const theme = useTheme();

  const emotionAnalysis = useEmotionAnalysis();

  const handleAnalyze = () => {
    if (!inputText.trim()) return;

    emotionAnalysis.mutate({
      text: inputText,
      family_id: familyId || undefined,
    });
  };

  const getEmotionColor = (emotion: string): string => {
    const emotionColors: Record<string, string> = {
      joy: theme.palette.success.main,
      sadness: theme.palette.info.main,
      anger: theme.palette.error.main,
      fear: theme.palette.warning.main,
      surprise: theme.palette.secondary.main,
      disgust: theme.palette.grey[600],
      love: '#e91e63',
      optimism: '#4caf50',
      pessimism: '#ff5722',
    };
    return emotionColors[emotion.toLowerCase()] || theme.palette.primary.main;
  };

  const getSentimentLabel = (
    score: number
  ): { label: string; color: string } => {
    if (score > 0.1)
      return { label: 'Positive', color: theme.palette.success.main };
    if (score < -0.1)
      return { label: 'Negative', color: theme.palette.error.main };
    return { label: 'Neutral', color: theme.palette.grey[600] };
  };

  const renderEmotionScores = (emotions: Record<string, number>) => {
    const sortedEmotions = Object.entries(emotions)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 6); // Show top 6 emotions

    return (
      <Grid container spacing={2}>
        {sortedEmotions.map(([emotion, score]) => (
          <Grid item xs={12} sm={6} key={emotion}>
            <Box sx={{ mb: 1 }}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  mb: 0.5,
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ textTransform: 'capitalize' }}
                >
                  {emotion}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {(score * 100).toFixed(1)}%
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={score * 100}
                sx={{
                  height: 8,
                  borderRadius: 1,
                  backgroundColor: theme.palette.grey[200],
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: getEmotionColor(emotion),
                    borderRadius: 1,
                  },
                }}
              />
            </Box>
          </Grid>
        ))}
      </Grid>
    );
  };

  return (
    <Card sx={{ maxWidth: 800, mx: 'auto', mt: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Psychology sx={{ mr: 2, color: theme.palette.primary.main }} />
          <Typography variant="h5" component="h2">
            AI Emotion Analysis
          </Typography>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={4}
              variant="outlined"
              label="Enter text to analyze emotions"
              placeholder="How are you feeling today? What's on your mind?"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              sx={{ mb: 2 }}
            />
          </Grid>

          <Grid item xs={12} sm={8}>
            <TextField
              fullWidth
              variant="outlined"
              label="Family ID (Optional)"
              placeholder="Enter family ID for personalized analysis"
              value={familyId}
              onChange={(e) => setFamilyId(e.target.value)}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleAnalyze}
              disabled={!inputText.trim() || emotionAnalysis.isPending}
              sx={{ height: '56px' }}
            >
              {emotionAnalysis.isPending ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                'Analyze Emotions'
              )}
            </Button>
          </Grid>
        </Grid>

        {emotionAnalysis.error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            Error analyzing emotions: {emotionAnalysis.error.message}
          </Alert>
        )}

        {emotionAnalysis.data && (
          <Box sx={{ mt: 4 }}>
            <Grid container spacing={3}>
              {/* Primary Emotion & Sentiment */}
              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h6" gutterBottom>
                    Primary Emotion
                  </Typography>
                  <Chip
                    label={emotionAnalysis.data.primary_emotion}
                    sx={{
                      backgroundColor: getEmotionColor(
                        emotionAnalysis.data.primary_emotion
                      ),
                      color: 'white',
                      fontWeight: 'bold',
                      fontSize: '1rem',
                      py: 1,
                      px: 2,
                    }}
                  />
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 1 }}
                  >
                    Confidence:{' '}
                    {(emotionAnalysis.data.confidence * 100).toFixed(1)}%
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h6" gutterBottom>
                    Sentiment
                  </Typography>
                  <Chip
                    label={
                      getSentimentLabel(emotionAnalysis.data.sentiment_score)
                        .label
                    }
                    sx={{
                      backgroundColor: getSentimentLabel(
                        emotionAnalysis.data.sentiment_score
                      ).color,
                      color: 'white',
                      fontWeight: 'bold',
                      fontSize: '1rem',
                      py: 1,
                      px: 2,
                    }}
                  />
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 1 }}
                  >
                    Score: {emotionAnalysis.data.sentiment_score.toFixed(3)}
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h6" gutterBottom>
                    Analysis Time
                  </Typography>
                  <Typography variant="body1">
                    {new Date(
                      emotionAnalysis.data.timestamp
                    ).toLocaleTimeString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {new Date(
                      emotionAnalysis.data.timestamp
                    ).toLocaleDateString()}
                  </Typography>
                </Paper>
              </Grid>

              {/* Emotion Breakdown */}
              <Grid item xs={12}>
                <Paper sx={{ p: 3 }}>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ display: 'flex', alignItems: 'center' }}
                  >
                    <TrendingUp sx={{ mr: 1 }} />
                    Emotion Breakdown
                  </Typography>
                  {renderEmotionScores(emotionAnalysis.data.emotion_scores)}
                </Paper>
              </Grid>

              {/* Detected Issues */}
              {emotionAnalysis.data.detected_issues.length > 0 && (
                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom color="warning.main">
                      Detected Concerns
                    </Typography>
                    <List dense>
                      {emotionAnalysis.data.detected_issues.map(
                        (issue, index) => (
                          <ListItem key={index} sx={{ px: 0 }}>
                            <ListItemText
                              primary={issue}
                              primaryTypographyProps={{
                                variant: 'body2',
                                color: 'warning.main',
                              }}
                            />
                          </ListItem>
                        )
                      )}
                    </List>
                  </Paper>
                </Grid>
              )}

              {/* Recommendations */}
              {emotionAnalysis.data.recommendations.length > 0 && (
                <Grid
                  item
                  xs={12}
                  md={emotionAnalysis.data.detected_issues.length > 0 ? 6 : 12}
                >
                  <Paper sx={{ p: 3 }}>
                    <Typography
                      variant="h6"
                      gutterBottom
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        color: 'success.main',
                      }}
                    >
                      <Recommend sx={{ mr: 1 }} />
                      AI Recommendations
                    </Typography>
                    <List dense>
                      {emotionAnalysis.data.recommendations.map(
                        (recommendation, index) => (
                          <ListItem key={index} sx={{ px: 0 }}>
                            <ListItemText
                              primary={recommendation}
                              primaryTypographyProps={{
                                variant: 'body2',
                                color: 'success.main',
                              }}
                            />
                          </ListItem>
                        )
                      )}
                    </List>
                  </Paper>
                </Grid>
              )}
            </Grid>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default EmotionAnalyzer;
