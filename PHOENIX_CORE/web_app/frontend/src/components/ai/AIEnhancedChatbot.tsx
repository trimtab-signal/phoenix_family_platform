import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Paper,
  Avatar,
  Chip,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  IconButton,
  useTheme,
  Divider,
  Tooltip,
} from '@mui/material';
import {
  Send,
  SmartToy,
  Person,
  Psychology,
  Lightbulb,
  Refresh,
  Clear,
} from '@mui/icons-material';
import {
  useEnhancedChatbot,
  useRealtimeEmotionAnalysis,
  type EmotionAnalysis,
} from '../../api/hooks';

interface ChatMessage {
  id: string;
  message: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  emotionAnalysis?: EmotionAnalysis;
  suggestedFollowups?: string[];
}

const AIEnhancedChatbot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [familyId, setFamilyId] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const theme = useTheme();

  const chatbot = useEnhancedChatbot();
  const realtimeEmotion = useRealtimeEmotionAnalysis();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Add welcome message
  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        message:
          "Hi! I'm your AI family assistant. I can analyze emotions, provide family advice, and help with communication. How can I help you today?",
        sender: 'ai',
        timestamp: new Date(),
      },
    ]);
  }, []);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      message: inputMessage,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await chatbot.mutateAsync({
        message: inputMessage,
        family_id: familyId || undefined,
        context: {
          previous_messages: messages.slice(-5), // Last 5 messages for context
        },
      });

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        message: response.response,
        sender: 'ai',
        timestamp: new Date(),
        emotionAnalysis: response.emotion_analysis,
        suggestedFollowups: response.suggested_followups,
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        message:
          'Sorry, I encountered an error processing your message. Please try again.',
        sender: 'ai',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const handleFollowupClick = (followup: string) => {
    setInputMessage(followup);
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome',
        message: 'Chat cleared! How can I help you today?',
        sender: 'ai',
        timestamp: new Date(),
      },
    ]);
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

  return (
    <Card
      sx={{
        maxWidth: 800,
        mx: 'auto',
        height: '80vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <CardContent sx={{ pb: 1 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <SmartToy sx={{ mr: 2, color: theme.palette.primary.main }} />
            <Typography variant="h5" component="h2">
              AI Family Assistant
            </Typography>
          </Box>
          <Box>
            <Tooltip title="Refresh Chat">
              <IconButton onClick={() => window.location.reload()}>
                <Refresh />
              </IconButton>
            </Tooltip>
            <Tooltip title="Clear Chat">
              <IconButton onClick={clearChat}>
                <Clear />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        <TextField
          fullWidth
          size="small"
          variant="outlined"
          label="Family ID (Optional)"
          placeholder="Enter your family ID for personalized responses"
          value={familyId}
          onChange={(e) => setFamilyId(e.target.value)}
          sx={{ mb: 2 }}
        />
      </CardContent>

      {/* Messages Area */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          px: 2,
          maxHeight: '60vh',
          '&::-webkit-scrollbar': {
            width: '8px',
          },
          '&::-webkit-scrollbar-track': {
            background: theme.palette.grey[100],
          },
          '&::-webkit-scrollbar-thumb': {
            background: theme.palette.grey[400],
            borderRadius: '4px',
          },
        }}
      >
        <List sx={{ py: 0 }}>
          {messages.map((message) => (
            <React.Fragment key={message.id}>
              <ListItem
                alignItems="flex-start"
                sx={{
                  flexDirection:
                    message.sender === 'user' ? 'row-reverse' : 'row',
                  px: 0,
                }}
              >
                <ListItemAvatar sx={{ minWidth: 48 }}>
                  <Avatar
                    sx={{
                      bgcolor:
                        message.sender === 'user'
                          ? theme.palette.primary.main
                          : theme.palette.secondary.main,
                      ml: message.sender === 'user' ? 1 : 0,
                      mr: message.sender === 'user' ? 0 : 1,
                    }}
                  >
                    {message.sender === 'user' ? <Person /> : <SmartToy />}
                  </Avatar>
                </ListItemAvatar>

                <Box sx={{ flex: 1, maxWidth: '70%' }}>
                  <Paper
                    elevation={1}
                    sx={{
                      p: 2,
                      bgcolor:
                        message.sender === 'user'
                          ? theme.palette.primary.light
                          : theme.palette.grey[100],
                      color:
                        message.sender === 'user' ? 'white' : 'text.primary',
                      borderRadius: 2,
                      ml: message.sender === 'user' ? 'auto' : 0,
                      mr: message.sender === 'user' ? 0 : 'auto',
                    }}
                  >
                    <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                      {message.message}
                    </Typography>

                    <Typography
                      variant="caption"
                      sx={{
                        display: 'block',
                        mt: 1,
                        opacity: 0.7,
                        textAlign: message.sender === 'user' ? 'right' : 'left',
                      }}
                    >
                      {message.timestamp.toLocaleTimeString()}
                    </Typography>

                    {/* Emotion Analysis for AI messages */}
                    {message.emotionAnalysis && message.sender === 'ai' && (
                      <Box sx={{ mt: 2 }}>
                        <Divider sx={{ my: 1 }} />
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            flexWrap: 'wrap',
                          }}
                        >
                          <Psychology
                            sx={{
                              fontSize: 16,
                              color: theme.palette.text.secondary,
                            }}
                          />
                          <Typography variant="caption" color="text.secondary">
                            Emotion detected:
                          </Typography>
                          <Chip
                            size="small"
                            label={message.emotionAnalysis.primary_emotion}
                            sx={{
                              backgroundColor: getEmotionColor(
                                message.emotionAnalysis.primary_emotion
                              ),
                              color: 'white',
                              fontSize: '0.7rem',
                            }}
                          />
                          <Typography variant="caption" color="text.secondary">
                            (
                            {(message.emotionAnalysis.confidence * 100).toFixed(
                              0
                            )}
                            %)
                          </Typography>
                        </Box>
                      </Box>
                    )}

                    {/* Suggested Follow-ups */}
                    {message.suggestedFollowups &&
                      message.suggestedFollowups.length > 0 && (
                        <Box sx={{ mt: 2 }}>
                          <Divider sx={{ my: 1 }} />
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                              mb: 1,
                            }}
                          >
                            <Lightbulb
                              sx={{
                                fontSize: 16,
                                color: theme.palette.text.secondary,
                              }}
                            />
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Suggestions:
                            </Typography>
                          </Box>
                          <Box
                            sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}
                          >
                            {message.suggestedFollowups.map(
                              (followup, index) => (
                                <Chip
                                  key={index}
                                  size="small"
                                  label={followup}
                                  onClick={() => handleFollowupClick(followup)}
                                  sx={{
                                    cursor: 'pointer',
                                    fontSize: '0.7rem',
                                    '&:hover': {
                                      backgroundColor:
                                        theme.palette.primary.light,
                                      color: 'white',
                                    },
                                  }}
                                />
                              )
                            )}
                          </Box>
                        </Box>
                      )}
                  </Paper>
                </Box>
              </ListItem>
            </React.Fragment>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <ListItem alignItems="flex-start" sx={{ px: 0 }}>
              <ListItemAvatar sx={{ minWidth: 48 }}>
                <Avatar sx={{ bgcolor: theme.palette.secondary.main, mr: 1 }}>
                  <SmartToy />
                </Avatar>
              </ListItemAvatar>
              <Paper
                elevation={1}
                sx={{
                  p: 2,
                  bgcolor: theme.palette.grey[100],
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <CircularProgress size={16} />
                <Typography variant="body2" color="text.secondary">
                  AI is thinking...
                </Typography>
              </Paper>
            </ListItem>
          )}
        </List>
        <div ref={messagesEndRef} />
      </Box>

      {/* Input Area */}
      <CardContent sx={{ pt: 1 }}>
        {chatbot.error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Error: {chatbot.error.message}
          </Alert>
        )}

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
          <TextField
            fullWidth
            multiline
            maxRows={4}
            variant="outlined"
            placeholder="Ask for family advice, share your feelings, or chat about anything..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isTyping}
          />
          <Button
            variant="contained"
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isTyping}
            sx={{ minWidth: 48, height: 56 }}
          >
            <Send />
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default AIEnhancedChatbot;
