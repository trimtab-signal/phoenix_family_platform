import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Alert,
  LinearProgress,
  Paper,
  useTheme,
  Avatar,
} from '@mui/material';
import {
  Psychology,
  TrendingUp,
  Add,
  Refresh,
  InsertEmoticon,
  SentimentVeryDissatisfied,
  SentimentDissatisfied,
  SentimentNeutral,
  SentimentSatisfied,
  SentimentVerySatisfied,
  Favorite,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

interface EmotionEntry {
  id: number;
  username: string;
  emotion: string;
  intensity: number;
  notes: string;
  timestamp: string;
}

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const emotions = [
  { name: 'Happy', color: '#4CAF50', icon: <SentimentVerySatisfied /> },
  { name: 'Sad', color: '#2196F3', icon: <SentimentVeryDissatisfied /> },
  { name: 'Angry', color: '#F44336', icon: <SentimentDissatisfied /> },
  { name: 'Excited', color: '#FF9800', icon: <SentimentSatisfied /> },
  { name: 'Calm', color: '#9C27B0', icon: <SentimentNeutral /> },
  { name: 'Anxious', color: '#FF5722', icon: <SentimentDissatisfied /> },
  { name: 'Grateful', color: '#8BC34A', icon: <Favorite /> },
  { name: 'Tired', color: '#607D8B', icon: <SentimentNeutral /> },
];

const EmotionTracker: React.FC = () => {
  const [username, setUsername] = useState('');
  const [selectedEmotion, setSelectedEmotion] = useState('');
  const [intensity, setIntensity] = useState(5);
  const [notes, setNotes] = useState('');
  const theme = useTheme();
  const queryClient = useQueryClient();

  // Fetch emotion entries
  const {
    data: emotionEntries = [],
    isLoading,
    error,
  } = useQuery<EmotionEntry[]>({
    queryKey: ['emotions'],
    queryFn: async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/emotions`);
        return response.data.data || [];
      } catch (err) {
        // Return empty array if endpoint doesn't exist yet
        return [];
      }
    },
  });

  // Add emotion mutation
  const addEmotionMutation = useMutation({
    mutationFn: async (emotion: Omit<EmotionEntry, 'id'>) => {
      const response = await axios.post(`${API_BASE_URL}/emotions`, emotion);
      return response.data;
    },
    onSuccess: () => {
      setNotes('');
      setIntensity(5);
      queryClient.invalidateQueries({ queryKey: ['emotions'] });
    },
  });

  const handleAddEmotion = () => {
    if (!username || !selectedEmotion) {
      return;
    }

    addEmotionMutation.mutate({
      username,
      emotion: selectedEmotion,
      intensity,
      notes,
      timestamp: new Date().toISOString(),
    });
  };

  const getEmotionIcon = (emotionName: string) => {
    const emotion = emotions.find((e) => e.name === emotionName);
    return emotion?.icon || <InsertEmoticon />;
  };

  const getEmotionColor = (emotionName: string) => {
    const emotion = emotions.find((e) => e.name === emotionName);
    return emotion?.color || theme.palette.primary.main;
  };

  const getIntensityLabel = (intensity: number): string => {
    if (intensity <= 2) return 'Low';
    if (intensity <= 4) return 'Mild';
    if (intensity <= 6) return 'Moderate';
    if (intensity <= 8) return 'High';
    return 'Very High';
  };

  const getRecentEmotions = () => {
    return emotionEntries.slice(0, 10);
  };

  const getEmotionStats = () => {
    const stats: Record<string, number> = {};
    emotionEntries.forEach((entry) => {
      stats[entry.emotion] = (stats[entry.emotion] || 0) + 1;
    });
    return Object.entries(stats)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5);
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
      <Typography
        variant="h4"
        gutterBottom
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          mb: 3,
        }}
      >
        <Psychology sx={{ color: theme.palette.primary.main }} />
        Family Emotion Tracker
      </Typography>

      {error && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Emotion tracking feature is being set up. You can still log emotions
          manually for now.
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Log New Emotion */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography
                variant="h6"
                gutterBottom
                sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <Add /> Log Your Emotion
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Your Name"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    variant="outlined"
                    size="small"
                  />
                </Grid>

                <Grid item xs={12}>
                  <FormControl fullWidth size="small">
                    <InputLabel>How are you feeling?</InputLabel>
                    <Select
                      value={selectedEmotion}
                      onChange={(e) => setSelectedEmotion(e.target.value)}
                      label="How are you feeling?"
                    >
                      {emotions.map((emotion) => (
                        <MenuItem key={emotion.name} value={emotion.name}>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                            }}
                          >
                            {emotion.icon}
                            {emotion.name}
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="body2" gutterBottom>
                    Intensity: {intensity}/10 ({getIntensityLabel(intensity)})
                  </Typography>
                  <Box sx={{ px: 1 }}>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={intensity}
                      onChange={(e) => setIntensity(parseInt(e.target.value))}
                      style={{ width: '100%' }}
                    />
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Notes (optional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    variant="outlined"
                    size="small"
                    multiline
                    rows={3}
                    placeholder="What's making you feel this way?"
                  />
                </Grid>

                <Grid item xs={12}>
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={handleAddEmotion}
                    disabled={
                      addEmotionMutation.isPending ||
                      !username ||
                      !selectedEmotion
                    }
                    startIcon={<Add />}
                  >
                    {addEmotionMutation.isPending
                      ? 'Logging...'
                      : 'Log Emotion'}
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Emotion Stats */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography
                variant="h6"
                gutterBottom
                sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <TrendingUp /> Recent Patterns
              </Typography>

              {getEmotionStats().length > 0 ? (
                <Grid container spacing={1}>
                  {getEmotionStats().map(([emotionName, count]) => (
                    <Grid item xs={12} key={emotionName}>
                      <Paper
                        sx={{
                          p: 2,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 2,
                        }}
                      >
                        <Box sx={{ color: getEmotionColor(emotionName) }}>
                          {getEmotionIcon(emotionName)}
                        </Box>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="body2">{emotionName}</Typography>
                          <LinearProgress
                            variant="determinate"
                            value={
                              (count /
                                Math.max(
                                  ...getEmotionStats().map(([, c]) => c)
                                )) *
                              100
                            }
                            sx={{
                              mt: 0.5,
                              height: 6,
                              borderRadius: 1,
                              '& .MuiLinearProgress-bar': {
                                backgroundColor: getEmotionColor(emotionName),
                              },
                            }}
                          />
                        </Box>
                        <Typography variant="body2" fontWeight="bold">
                          {count}
                        </Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  textAlign="center"
                  sx={{ py: 4 }}
                >
                  No emotion data yet. Start tracking your emotions to see
                  patterns!
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Emotions */}
        <Grid item xs={12}>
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
                  <Psychology /> Recent Emotions ({emotionEntries.length})
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<Refresh />}
                  onClick={() =>
                    queryClient.invalidateQueries({ queryKey: ['emotions'] })
                  }
                  disabled={isLoading}
                  size="small"
                >
                  Refresh
                </Button>
              </Box>

              {isLoading ? (
                <Typography variant="body2" color="text.secondary">
                  Loading emotions...
                </Typography>
              ) : getRecentEmotions().length === 0 ? (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  textAlign="center"
                  sx={{ py: 4 }}
                >
                  No emotions logged yet. Be the first to share how you're
                  feeling!
                </Typography>
              ) : (
                <List>
                  {getRecentEmotions().map((entry) => (
                    <ListItem
                      key={entry.id}
                      sx={{
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 2,
                        mb: 1,
                      }}
                    >
                      <ListItemIcon>
                        <Avatar
                          sx={{
                            bgcolor: getEmotionColor(entry.emotion),
                            color: 'white',
                          }}
                        >
                          {getEmotionIcon(entry.emotion)}
                        </Avatar>
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                              mb: 0.5,
                            }}
                          >
                            <Typography variant="subtitle1" fontWeight="bold">
                              {entry.username}
                            </Typography>
                            <Chip
                              label={entry.emotion}
                              size="small"
                              sx={{
                                backgroundColor: getEmotionColor(entry.emotion),
                                color: 'white',
                              }}
                            />
                            <Chip
                              label={`${entry.intensity}/10`}
                              size="small"
                              variant="outlined"
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            {entry.notes && (
                              <Typography variant="body2" sx={{ mb: 0.5 }}>
                                "{entry.notes}"
                              </Typography>
                            )}
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {new Date(entry.timestamp).toLocaleString()}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default EmotionTracker;
