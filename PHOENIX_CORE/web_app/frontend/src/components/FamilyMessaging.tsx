import React, { useState, useEffect, useRef } from 'react';
import useFocusTrap from '../utils/useFocusTrap';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Fab,
  useTheme,
  Avatar,
  Badge,
  Tooltip,
  Tabs,
  Tab,
  Paper,
} from '@mui/material';
import { useAppStore } from '../store/appStore';
import {
  Add,
  Send,
  Delete,
  Refresh,
  Message,
  Circle,
  Wifi,
  WifiOff,
  Psychology,
  EmojiEmotions,
  Mic,
  Brush,
  Gif,
  Palette,
  FlashOn,
  Book,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import useWebSocket, { WebSocketMessage } from '../hooks/useWebSocket';
import AIEmotionAnalyzer from './ai/AIEmotionAnalyzer';
import AudioPlayer from './AudioPlayer';
import Diary from './Diary';

interface ChatMessage {
  id: number;
  username: string;
  message: string;
  timestamp: string;
  status: string;
  emotion?: string;
  sentiment?: number;
  messageType?: string;
  audioUrl?: string;
  duration?: number;
}

interface OnlineUser {
  id: number;
  username: string;
  lastSeen: string;
}

const API_BASE_URL = 'http://127.0.0.1:8000/api';
const WS_BASE_URL = 'ws://127.0.0.1:8000/ws';

// Family-themed emoji and sticker options for kids
const FAMILY_EMOJIS = [
  '😊',
  '😄',
  '🥰',
  '😍',
  '🤗',
  '😘',
  '❤️',
  '💕',
  '🌟',
  '⭐',
  '🎉',
  '🎊',
  '🎈',
  '🎁',
  '🍎',
  '🍕',
  '🍦',
  '🎮',
  '🏆',
  '🎨',
  '🐶',
  '🐱',
  '🐭',
  '🐹',
  '🐰',
  '🦊',
  '🐻',
  '🐼',
  '🐨',
  '🐯',
  '🌈',
  '🌞',
  '🌻',
  '🌸',
  '🌺',
  '🌹',
  '🌼',
  '🌷',
  '🌻',
  '🌺',
  '🏠',
  '👨‍👩‍👧‍👦',
  '👨‍👩‍👧',
  '👨‍👩‍👦',
  '👨‍👩‍👧‍👦',
  '👨‍👩‍👦‍👦',
  '👨‍👩‍👧‍👧',
  '👨‍👨‍👧‍👦',
  '👩‍👩‍👧‍👦',
  '👨‍👨‍👦‍👦',
];

const MESSAGE_EFFECTS = [
  { name: 'None', value: '', icon: '💬' },
  { name: 'Confetti', value: 'confetti', icon: '🎊' },
  { name: 'Fireworks', value: 'fireworks', icon: '🎆' },
  { name: 'Hearts', value: 'hearts', icon: '💖' },
  { name: 'Stars', value: 'stars', icon: '✨' },
  { name: 'Slime', value: 'slime', icon: '🟢' },
];

const CHAT_THEMES = [
  {
    name: 'Default',
    value: 'default',
    colors: { bg: '#ffffff', text: '#000000' },
  },
  {
    name: 'Rainbow',
    value: 'rainbow',
    colors: {
      bg: 'linear-gradient(45deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #4b0082, #9400d3)',
      text: '#ffffff',
    },
  },
  { name: 'Ocean', value: 'ocean', colors: { bg: '#e0f7fa', text: '#00695c' } },
  {
    name: 'Forest',
    value: 'forest',
    colors: { bg: '#e8f5e8', text: '#2e7d32' },
  },
  { name: 'Space', value: 'space', colors: { bg: '#0d0d0d', text: '#ffffff' } },
];

// Small helper for message status color
const getStatusColor = (status?: string) => {
  switch (status) {
    case 'sent':
      return 'green';
    case 'delivered':
      return 'blue';
    case 'read':
      return 'purple';
    default:
      return 'gray';
  }
};

export const FamilyMessaging: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [newMessage, setNewMessage] = useState('');
  const [username, setUsername] = useState('FamilyMember');
  const [userId] = useState(1); // In real app, get from auth context
  const [showDialog, setShowDialog] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [isTyping, setIsTyping] = useState<string[]>([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [showDrawingPad, setShowDrawingPad] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const [messageEffect, setMessageEffect] = useState<string>('');
  const [chatTheme, setChatTheme] = useState<string>('default');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  // Refs for dialog containers so we can trap focus when open
  const usernameDialogRef = useRef<HTMLDivElement | null>(null);
  const emojiPickerRef = useRef<HTMLDivElement | null>(null);
  const voiceRecorderRef = useRef<HTMLDivElement | null>(null);
  const drawingPadRef = useRef<HTMLDivElement | null>(null);
  // Audio recording refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Focus trap hook (lazy import to avoid bundling issues if not used)
  // We'll import the hook dynamically below
  useFocusTrap(usernameDialogRef, showDialog);
  useFocusTrap(emojiPickerRef, showEmojiPicker);
  useFocusTrap(voiceRecorderRef, showVoiceRecorder);
  useFocusTrap(drawingPadRef, showDrawingPad);
  const theme = useTheme();
  const compact = useAppStore((state) => state.compact);
  const kidMode = useAppStore((state) => state.kidMode);
  const queryClient = useQueryClient();

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // Scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // WebSocket connection
  const {
    isConnected,
    sendMessage: sendWebSocketMessage,
    lastMessage,
  } = useWebSocket({
    url: WS_BASE_URL,
    userId,
    onMessage: (message: WebSocketMessage) => {
      console.log('📨 Received WebSocket message:', message);

      switch (message.type) {
        case 'welcome':
          console.log('✅ Connected to Family Platform');
          break;

        case 'new_message':
          // Real-time message received
          queryClient.invalidateQueries({ queryKey: ['messages'] });
          scrollToBottom();
          break;

        case 'user_typing':
          setIsTyping((prev) => {
            const userId = message.user_id;
            const username = message.username;
            if (!prev.includes(username)) {
              return [...prev, username];
            }
            return prev;
          });

          // Remove typing indicator after 3 seconds
          setTimeout(() => {
            setIsTyping((prev) => prev.filter((u) => u !== message.username));
          }, 3000);
          break;

        case 'online_users':
          setOnlineUsers(message.users || []);
          break;

        case 'emotion_analysis':
          // Display emotion analysis result
          console.log('🧠 Emotion analysis:', message.emotion);
          break;
      }
    },
    onConnect: () => {
      console.log('🟢 Family messaging connected');
    },
    onDisconnect: () => {
      console.log('🔴 Family messaging disconnected');
    },
  });

  // Fetch messages (fallback to polling if WebSocket fails)
  const {
    data: messages = [],
    isLoading,
    error,
  } = useQuery<ChatMessage[]>({
    queryKey: ['messages'],
    queryFn: async () => {
      const response = await axios.get(`${API_BASE_URL}/messages`);
      return response.data.data || [];
    },
    refetchInterval: isConnected ? false : 5000, // Only poll if WebSocket disconnected
  });

  // Send message mutation with WebSocket support
  const sendMessageMutation = useMutation({
    mutationFn: async (data: { username: string; message: string }) => {
      const response = await axios.post(`${API_BASE_URL}/messages`, data);
      return response.data;
    },
    onSuccess: (data, variables) => {
      setNewMessage('');

      // Send real-time notification via WebSocket
      if (isConnected) {
        sendWebSocketMessage({
          type: 'family_message',
          content: variables.message,
          username: variables.username,
          family_id: 1, // Default family ID
          timestamp: new Date().toISOString(),
        });
      }

      queryClient.invalidateQueries({ queryKey: ['messages'] });
      scrollToBottom();
    },
  });

  // Delete message mutation
  const deleteMessageMutation = useMutation({
    mutationFn: async (messageId: number) => {
      await axios.delete(`${API_BASE_URL}/messages/${messageId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
    },
  });

  // Handle typing indicators
  const handleTyping = () => {
    if (isConnected && username) {
      sendWebSocketMessage({
        type: 'user_typing',
        user_id: userId,
        username,
        timestamp: new Date().toISOString(),
      });
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !username.trim()) {
      setShowDialog(true);
      return;
    }

    // Send emotion analysis request for AI learning
    if (isConnected) {
      sendWebSocketMessage({
        type: 'analyze_emotion',
        content: newMessage.trim(),
        user_id: userId,
        username,
      });
    }

    sendMessageMutation.mutate({
      username: username.trim(),
      message: newMessage.trim(),
    });
  };

  const handleDeleteMessage = (messageId: number) => {
    deleteMessageMutation.mutate(messageId);
  };

  // Kids-First Feature Handlers
  const handleEmojiSelect = (emoji: string) => {
    setNewMessage((prev) => prev + emoji);
    setShowEmojiPicker(false);
  };

  const handleVoiceRecord = async () => {
    if (kidMode) {
      setRecordingError('Voice recording is disabled in Kid Mode');
      return;
    }
    if (!isRecording) {
      try {
        setRecordingError(null);
        setRecordingTime(0);

        // Request microphone permission and get audio stream
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            sampleRate: 44100,
          },
        });

        audioStreamRef.current = stream;

        // Create MediaRecorder with WebM format for better compression
        const mediaRecorder = new MediaRecorder(stream, {
          mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
            ? 'audio/webm;codecs=opus'
            : 'audio/webm',
        });

        mediaRecorderRef.current = mediaRecorder;
        const audioChunks: Blob[] = [];

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunks.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunks, {
            type: mediaRecorder.mimeType,
          });
          setAudioBlob(audioBlob);

          // Stop all tracks to release microphone
          stream.getTracks().forEach((track) => track.stop());
          audioStreamRef.current = null;
        };

        // Start recording
        mediaRecorder.start(100); // Collect data every 100ms
        setIsRecording(true);

        // Start timer
        recordingTimerRef.current = setInterval(() => {
          setRecordingTime((prev) => prev + 1);
        }, 1000);
      } catch (error) {
        console.error('Error starting voice recording:', error);
        setRecordingError(
          error instanceof Error && error.name === 'NotAllowedError'
            ? 'Microphone permission denied. Please allow microphone access to record voice messages.'
            : 'Failed to start voice recording. Please check your microphone and try again.'
        );
      }
    } else {
      // Stop recording
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state === 'recording'
      ) {
        mediaRecorderRef.current.stop();
      }

      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }

      setIsRecording(false);
    }
  };

  const handleSendVoiceMessage = async () => {
    if (kidMode) {
      console.warn('Voice message upload blocked by kidMode');
      setRecordingError('Voice messages are disabled in Kid Mode');
      return;
    }
    if (!audioBlob) return;

    try {
      // Create form data for file upload
      const formData = new FormData();
      formData.append('audio', audioBlob, `voice_message_${Date.now()}.webm`);
      formData.append('username', username);
      formData.append('userId', userId.toString());
      formData.append('duration', recordingTime.toString());

      // Upload audio file to backend
      const response = await axios.post(
        `${API_BASE_URL}/messages/audio`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      // Add the audio message to the chat
      const audioMessage = {
        id: Date.now(),
        username: username,
        message: `[Voice Message: ${recordingTime}s]`,
        timestamp: new Date().toISOString(),
        status: 'sent',
        audioUrl: response.data.audioUrl,
        duration: recordingTime,
        messageType: 'audio',
      };

      // Update messages state (assuming we have access to messages)
      // This would need to be integrated with the existing message handling

      // Reset recording state
      setAudioBlob(null);
      setRecordingTime(0);
      setShowVoiceRecorder(false);
    } catch (error) {
      console.error('Error uploading voice message:', error);
      setRecordingError('Failed to send voice message. Please try again.');
    }
  };

  const handleDrawingComplete = (drawingData: string) => {
    // In a real implementation, this would be a base64 image
    setNewMessage((prev) => prev + ' [Drawing] ');
    setShowDrawingPad(false);
  };

  const handleSendMessageWithEffect = async () => {
    if (!newMessage.trim() && !messageEffect) {
      setShowDialog(true);
      return;
    }

    const messageData = {
      username: username.trim(),
      message: newMessage.trim(),
      effect: messageEffect,
      theme: chatTheme,
    };

    // Send emotion analysis request for AI learning
    if (isConnected) {
      sendWebSocketMessage({
        type: 'analyze_emotion',
        content: newMessage.trim(),
        user_id: userId,
        username,
      });
    }

    sendMessageMutation.mutate(messageData);
  };

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Cleanup recording resources when component unmounts or dialog closes
  useEffect(() => {
    return () => {
      // Stop recording if active
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state === 'recording'
      ) {
        mediaRecorderRef.current.stop();
      }

      // Stop audio stream
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((track) => track.stop());
      }

      // Clear timer
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, []);

  // Cleanup when voice recorder dialog closes
  useEffect(() => {
    if (!showVoiceRecorder) {
      setIsRecording(false);
      setRecordingTime(0);
      setAudioBlob(null);
      setRecordingError(null);

      // Stop recording if active
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state === 'recording'
      ) {
        mediaRecorderRef.current.stop();
      }

      // Stop audio stream
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((track) => track.stop());
        audioStreamRef.current = null;
      }

      // Clear timer
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
    }
  }, [showVoiceRecorder]);

  // Connection status indicator
  const ConnectionStatus: React.FC = () => {
    return (
      <List>
        {messages.map((m: ChatMessage) => (
          <ListItem
            key={m.id}
            sx={{ alignItems: 'flex-start', py: compact ? 0.5 : undefined }}
          >
            <Avatar
              sx={{
                width: compact ? 28 : 40,
                height: compact ? 28 : 40,
                mr: 1,
              }}
            >
              {m.username?.[0]}
            </Avatar>
            <ListItemText
              primary={
                <strong style={{ fontSize: compact ? 13 : undefined }}>
                  {m.username}
                </strong>
              }
              secondary={
                <span style={{ fontSize: compact ? 13 : undefined }}>
                  {m.message}
                </span>
              }
            />
            <ListItemSecondaryAction>
              <IconButton
                edge="end"
                size={compact ? 'small' : 'medium'}
                onClick={() => handleDeleteMessage(m.id)}
              >
                <Delete />
              </IconButton>
            </ListItemSecondaryAction>
          </ListItem>
        ))}
      </List>
    );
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
        <Message sx={{ color: theme.palette.primary.main }} />
        Family Communication Hub
        <ConnectionStatus />
        {onlineUsers.length > 0 && (
          <Badge badgeContent={onlineUsers.length} color="primary">
            <Chip label="Online" size="small" />
          </Badge>
        )}
      </Typography>

      <Paper sx={{ width: '100%', borderRadius: 3, overflow: 'hidden' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label="family communication tabs"
            sx={{
              '& .MuiTabs-indicator': {
                height: 3,
                borderRadius: '3px 3px 0 0',
              },
              '& .MuiTab-root': {
                minHeight: compact ? 48 : 72,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: compact ? '0.875rem' : undefined,
                paddingTop: compact ? 6 : undefined,
                paddingBottom: compact ? 6 : undefined,
              },
            }}
          >
            <Tab
              label="Messages"
              icon={<Message />}
              iconPosition="start"
              sx={{
                '& .MuiSvgIcon-root': {
                  mr: 1,
                },
              }}
            />
            <Tab
              label="Diary & Journal"
              icon={<Book />}
              iconPosition="start"
              sx={{
                '& .MuiSvgIcon-root': {
                  mr: 1,
                },
              }}
            />
          </Tabs>
        </Box>

        {/* Messages Tab */}
        {tabValue === 0 && (
          <Box sx={{ p: compact ? 2 : 3 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                Error loading messages. Please check your connection.
              </Alert>
            )}

            {/* Username Input */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: compact ? 1 : 2,
                    alignItems: 'center',
                  }}
                >
                  <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 50%' } }}>
                    <TextField
                      fullWidth
                      label="Your Name"
                      value={username}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setUsername(e.target.value)
                      }
                      variant="outlined"
                      size={compact ? 'small' : 'small'}
                    />
                  </Box>
                  <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 50%' } }}>
                    <Chip
                      label={username || 'Anonymous'}
                      color="primary"
                      variant="outlined"
                      sx={{ minWidth: 100 }}
                    />
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Messages List */}
            <Card sx={{ mb: 3, maxHeight: 400, overflow: 'auto' }}>
              <CardContent>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 2,
                  }}
                >
                  <Typography variant="h6">
                    Family Chat ({messages.length} messages)
                  </Typography>
                  <IconButton
                    onClick={() =>
                      queryClient.invalidateQueries({ queryKey: ['messages'] })
                    }
                    disabled={isLoading}
                  >
                    <Refresh />
                  </IconButton>
                </Box>

                {isLoading ? (
                  <Typography variant="body2" color="text.secondary">
                    Loading messages...
                  </Typography>
                ) : messages.length === 0 ? (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    textAlign="center"
                    sx={{ py: 4 }}
                  >
                    No messages yet. Start the conversation!
                  </Typography>
                ) : (
                  <List>
                    {messages.map((message) => (
                      <ListItem
                        key={message.id}
                        sx={{
                          border: 1,
                          borderColor: 'divider',
                          borderRadius: 2,
                          mb: compact ? 0.75 : 1,
                          py: compact ? 0.5 : 1,
                          bgcolor:
                            message.username === username
                              ? 'action.selected'
                              : 'background.paper',
                          alignItems: 'flex-start',
                        }}
                      >
                        <Avatar
                          sx={{
                            mr: compact ? 1 : 2,
                            bgcolor: theme.palette.primary.main,
                            width: compact ? 28 : 40,
                            height: compact ? 28 : 40,
                            fontSize: compact ? '0.9rem' : undefined,
                          }}
                        >
                          {message.username.charAt(0).toUpperCase()}
                        </Avatar>
                        <ListItemText
                          primary={
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: compact ? 0.5 : 1,
                              }}
                            >
                              <Typography
                                variant="subtitle2"
                                sx={{
                                  fontSize: compact ? '0.9rem' : undefined,
                                }}
                              >
                                {message.username}
                              </Typography>
                              {message.emotion && (
                                <Tooltip
                                  title={`Emotion: ${message.emotion} ${message.sentiment ? `(${message.sentiment > 0.5 ? 'Positive' : 'Negative'})` : ''}`}
                                >
                                  <Chip
                                    icon={<Psychology />}
                                    label={message.emotion}
                                    size="small"
                                    color={
                                      message.sentiment &&
                                      message.sentiment > 0.5
                                        ? 'success'
                                        : 'secondary'
                                    }
                                    variant="outlined"
                                  />
                                </Tooltip>
                              )}
                              <Circle
                                sx={{
                                  fontSize: 8,
                                  color: getStatusColor(message.status),
                                }}
                              />
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ ml: compact ? 0.5 : 1 }}
                              >
                                {new Date(
                                  message.timestamp
                                ).toLocaleTimeString()}
                              </Typography>
                            </Box>
                          }
                          secondary={
                            message.messageType === 'audio' ? (
                              <Box sx={{ mt: compact ? 0.5 : 1 }}>
                                <AudioPlayer
                                  audioUrl={message.audioUrl || ''}
                                  duration={message.duration}
                                  filename={`voice_message_${message.id}.webm`}
                                  messageId={message.id.toString()}
                                />
                              </Box>
                            ) : (
                              <Typography
                                sx={{
                                  fontSize: compact ? '0.95rem' : undefined,
                                }}
                              >
                                {message.message}
                              </Typography>
                            )
                          }
                        />
                        {message.username === username && (
                          <ListItemSecondaryAction>
                            <IconButton
                              edge="end"
                              onClick={() => handleDeleteMessage(message.id)}
                              disabled={deleteMessageMutation.isPending}
                              size={compact ? 'small' : 'medium'}
                            >
                              <Delete />
                            </IconButton>
                          </ListItemSecondaryAction>
                        )}
                      </ListItem>
                    ))}

                    {/* Typing indicators */}
                    {isTyping.length > 0 && (
                      <ListItem>
                        <Avatar
                          sx={{ mr: 2, bgcolor: theme.palette.grey[400] }}
                        >
                          ✍️
                        </Avatar>
                        <ListItemText
                          secondary={
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              fontStyle="italic"
                            >
                              {isTyping.join(', ')}{' '}
                              {isTyping.length === 1 ? 'is' : 'are'} typing...
                            </Typography>
                          }
                        />
                      </ListItem>
                    )}

                    <div ref={messagesEndRef} />
                  </List>
                )}
              </CardContent>
            </Card>

            {/* Message Input */}
            <Card>
              <CardContent>
                {/* Kids-First Expression Buttons */}
                <Box sx={{ mb: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Tooltip title="Add Emoji/Sticker">
                    <IconButton
                      onClick={() => setShowEmojiPicker(true)}
                      color="primary"
                      sx={{
                        bgcolor: 'primary.light',
                        '&:hover': { bgcolor: 'primary.main' },
                      }}
                    >
                      <EmojiEmotions />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Voice Message">
                    <IconButton
                      onClick={handleVoiceRecord}
                      color={isRecording ? 'error' : 'primary'}
                      sx={{
                        bgcolor: isRecording ? 'error.light' : 'primary.light',
                        '&:hover': {
                          bgcolor: isRecording ? 'error.main' : 'primary.main',
                        },
                        animation: isRecording ? 'pulse 1s infinite' : 'none',
                      }}
                    >
                      <Mic />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Draw a Picture">
                    <IconButton
                      onClick={() => {
                        if (!kidMode) setShowDrawingPad(true);
                      }}
                      color="secondary"
                      sx={{
                        bgcolor: 'secondary.light',
                        '&:hover': { bgcolor: 'secondary.main' },
                      }}
                    >
                      <Brush />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Message Effects">
                    <IconButton
                      onClick={() =>
                        setMessageEffect(messageEffect ? '' : 'confetti')
                      }
                      color={messageEffect ? 'warning' : 'primary'}
                      sx={{
                        bgcolor: messageEffect
                          ? 'warning.light'
                          : 'primary.light',
                        '&:hover': {
                          bgcolor: messageEffect
                            ? 'warning.main'
                            : 'primary.main',
                        },
                      }}
                    >
                      <FlashOn />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Chat Theme">
                    <IconButton
                      onClick={() =>
                        setChatTheme(
                          chatTheme === 'default' ? 'rainbow' : 'default'
                        )
                      }
                      color="info"
                      sx={{
                        bgcolor: 'info.light',
                        '&:hover': { bgcolor: 'info.main' },
                      }}
                    >
                      <Palette />
                    </IconButton>
                  </Tooltip>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: 2,
                    alignItems: 'center',
                  }}
                >
                  <Box sx={{ flex: { xs: '1 1 100%', sm: '3 1 75%' } }}>
                    <Box sx={{ position: 'relative' }}>
                      <TextField
                        fullWidth
                        multiline
                        rows={compact ? 1 : 2}
                        label="Type your message..."
                        value={newMessage}
                        onChange={(
                          e: React.ChangeEvent<
                            HTMLInputElement | HTMLTextAreaElement
                          >
                        ) => {
                          setNewMessage(e.target.value);
                          handleTyping(); // Send typing indicator
                        }}
                        variant="outlined"
                        onKeyPress={(
                          e: React.KeyboardEvent<HTMLDivElement>
                        ) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessageWithEffect();
                          }
                        }}
                      />
                      <AIEmotionAnalyzer
                        messageText={newMessage}
                        onEmotionChange={(emotion) => {
                          // Optional: Store emotion for message metadata
                          console.log('Emotion detected:', emotion);
                        }}
                      />
                    </Box>
                  </Box>
                  <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 25%' } }}>
                    <Button
                      fullWidth
                      variant="contained"
                      onClick={handleSendMessageWithEffect}
                      disabled={
                        sendMessageMutation.isPending ||
                        (!newMessage.trim() && !messageEffect)
                      }
                      startIcon={<Send />}
                      size="large"
                    >
                      {sendMessageMutation.isPending ? 'Sending...' : 'Send'}
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Box>
        )}

        {/* Diary Tab */}
        {tabValue === 1 && (
          <Box sx={{ p: 0 }}>
            <Diary userId={userId} />
          </Box>
        )}
      </Paper>

      {/* Username Required Dialog */}
      <Dialog
        open={showDialog}
        onClose={() => setShowDialog(false)}
        aria-labelledby="username-required-title"
      >
        <div ref={usernameDialogRef} tabIndex={-1}>
          <DialogTitle id="username-required-title">
            Username Required
          </DialogTitle>
          <DialogContent>
            <Typography>
              Please enter your name before sending a message.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowDialog(false)}>OK</Button>
          </DialogActions>
        </div>
      </Dialog>

      {/* Emoji/Sticker Picker Dialog */}
      <Dialog
        open={showEmojiPicker}
        onClose={() => setShowEmojiPicker(false)}
        maxWidth="sm"
        fullWidth
        aria-labelledby="emoji-picker-title"
      >
        <div ref={emojiPickerRef} tabIndex={-1}>
          <DialogTitle id="emoji-picker-title">
            Choose an Emoji or Sticker
          </DialogTitle>
          <DialogContent>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(10, 1fr)',
                gap: 1,
                p: 2,
              }}
            >
              {FAMILY_EMOJIS.map((emoji, index) => (
                <Button
                  key={index}
                  onClick={() => handleEmojiSelect(emoji)}
                  sx={{
                    minWidth: 'auto',
                    width: 40,
                    height: 40,
                    fontSize: '1.5rem',
                    p: 0,
                    '&:hover': { bgcolor: 'primary.light' },
                  }}
                >
                  {emoji}
                </Button>
              ))}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowEmojiPicker(false)}>Close</Button>
          </DialogActions>
        </div>
      </Dialog>

      {/* Voice Recorder Dialog */}
      <Dialog
        open={showVoiceRecorder}
        onClose={() => setShowVoiceRecorder(false)}
        aria-labelledby="voice-recorder-title"
      >
        <div ref={voiceRecorderRef} tabIndex={-1}>
          <DialogTitle id="voice-recorder-title">Voice Message</DialogTitle>
          <DialogContent>
            <Box sx={{ textAlign: 'center', py: 4 }}>
              {recordingError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {recordingError}
                </Alert>
              )}

              <IconButton
                onClick={handleVoiceRecord}
                disabled={!!recordingError}
                color={isRecording ? 'error' : 'primary'}
                sx={{
                  width: 80,
                  height: 80,
                  bgcolor: isRecording ? 'error.main' : 'primary.main',
                  '&:hover': {
                    bgcolor: isRecording ? 'error.dark' : 'primary.dark',
                  },
                  mb: 2,
                  animation: isRecording ? 'pulse 1s infinite' : 'none',
                }}
              >
                <Mic sx={{ fontSize: 40, color: 'white' }} />
              </IconButton>

              <Typography variant="h6">
                {isRecording
                  ? `Recording... ${recordingTime}s`
                  : audioBlob
                    ? 'Recording Complete'
                    : 'Tap to start recording'}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                {isRecording
                  ? 'Tap the microphone to stop recording'
                  : audioBlob
                    ? `Recorded ${recordingTime} seconds. Ready to send!`
                    : 'Tap the microphone to start recording your voice message'}
              </Typography>

              {audioBlob && (
                <Box sx={{ mt: 2 }}>
                  <audio controls style={{ width: '100%' }}>
                    <source
                      src={URL.createObjectURL(audioBlob!)}
                      type={audioBlob!.type}
                    />
                    Your browser does not support audio playback.
                  </audio>
                </Box>
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowVoiceRecorder(false)}>Cancel</Button>
            {audioBlob && (
              <Button
                onClick={handleSendVoiceMessage}
                variant="contained"
                color="primary"
              >
                Send Voice Message
              </Button>
            )}
          </DialogActions>
        </div>
      </Dialog>

      {/* Simple Drawing Pad Dialog */}
      <Dialog
        open={showDrawingPad}
        onClose={() => setShowDrawingPad(false)}
        maxWidth="md"
        fullWidth
        aria-labelledby="drawing-pad-title"
      >
        <div ref={drawingPadRef} tabIndex={-1}>
          <DialogTitle id="drawing-pad-title">Draw a Picture</DialogTitle>
          <DialogContent>
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" gutterBottom>
                Drawing Pad Coming Soon! 🎨
              </Typography>
              <Typography variant="body2" color="text.secondary">
                This feature will let you draw pictures to send as messages. For
                now, you can use emojis and stickers to express yourself!
              </Typography>
              <Box sx={{ mt: 3 }}>
                <Button
                  variant="contained"
                  onClick={() => handleDrawingComplete('placeholder')}
                  startIcon={<Brush />}
                >
                  Add Drawing Placeholder
                </Button>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowDrawingPad(false)}>Close</Button>
          </DialogActions>
        </div>
      </Dialog>
    </Box>
  );
};

export default FamilyMessaging;
