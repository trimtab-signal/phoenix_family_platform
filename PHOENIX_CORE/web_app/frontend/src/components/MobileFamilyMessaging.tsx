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
  SwipeableDrawer,
  BottomNavigation,
  BottomNavigationAction,
  AppBar,
  Toolbar,
  useMediaQuery,
  Slide,
  Paper,
} from '@mui/material';
import {
  Send,
  Delete,
  Message,
  Wifi,
  WifiOff,
  Psychology,
  Add,
  Menu,
  ArrowBack,
  MoreVert,
  Mic,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import useWebSocket, { WebSocketMessage } from '../hooks/useWebSocket';
import {
  useResponsive,
  mobileResponsiveStyles,
} from '../styles/mobileResponsive';
import AudioPlayer from './AudioPlayer';
import { useAppStore } from '../store/appStore';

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

const MobileFamilyMessaging: React.FC = () => {
  const [newMessage, setNewMessage] = useState('');
  const [username, setUsername] = useState('FamilyMember');
  const [userId] = useState(1);
  const [showDialog, setShowDialog] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [isTyping, setIsTyping] = useState<string[]>([]);
  const [showUserList, setShowUserList] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageInputRef = useRef<HTMLInputElement>(null);
  const settingsDialogRef = useRef<HTMLDivElement | null>(null);
  const usernameDialogRef = useRef<HTMLDivElement | null>(null);
  const voiceRecorderRef = useRef<HTMLDivElement | null>(null);
  // Audio recording refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  const theme = useTheme();
  const queryClient = useQueryClient();
  const { isMobile, isTablet } = useResponsive();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('md'));
  const kidMode = useAppStore((state) => state.kidMode);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // WebSocket connection
  const { isConnected, sendMessage: sendWebSocketMessage } = useWebSocket({
    url: WS_BASE_URL,
    userId,
    onMessage: (message: WebSocketMessage) => {
      switch (message.type) {
        case 'new_message':
          queryClient.invalidateQueries({ queryKey: ['messages'] });
          scrollToBottom();
          break;
        case 'user_typing':
          setIsTyping((prev) => {
            const username = message.username;
            if (!prev.includes(username)) {
              return [...prev, username];
            }
            return prev;
          });
          setTimeout(() => {
            setIsTyping((prev) => prev.filter((u) => u !== message.username));
          }, 3000);
          break;
        case 'online_users':
          setOnlineUsers(message.users || []);
          break;
      }
    },
  });

  // Fetch messages
  const { data: messages = [], isLoading } = useQuery<ChatMessage[]>({
    queryKey: ['messages'],
    queryFn: async () => {
      const response = await axios.get(`${API_BASE_URL}/messages`);
      return response.data.data || [];
    },
    refetchInterval: isConnected ? false : 5000,
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (data: { username: string; message: string }) => {
      const response = await axios.post(`${API_BASE_URL}/messages`, data);
      return response.data;
    },
    onSuccess: (data, variables) => {
      setNewMessage('');

      if (isConnected) {
        sendWebSocketMessage({
          type: 'family_message',
          content: variables.message,
          username: variables.username,
          family_id: 1,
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

  const handleSendMessage = () => {
    if (!newMessage.trim() || !username.trim()) {
      setShowDialog(true);
      return;
    }

    sendMessageMutation.mutate({
      username: username.trim(),
      message: newMessage.trim(),
    });
  };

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

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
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

        // Create MediaRecorder with WebM format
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
        mediaRecorder.start(100);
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
      setRecordingError('Voice message uploads are disabled in Kid Mode');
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

      // Reset recording state
      setAudioBlob(null);
      setRecordingTime(0);
      setShowVoiceRecorder(false);
    } catch (error) {
      console.error('Error uploading voice message:', error);
      setRecordingError('Failed to send voice message. Please try again.');
    }
  };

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

  // Focus traps for dialogs
  useFocusTrap(settingsDialogRef, showSettings);
  useFocusTrap(usernameDialogRef, showDialog);
  useFocusTrap(voiceRecorderRef, showVoiceRecorder);

  // Mobile-specific styles
  const styles = {
    container: {
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    },
    header: {
      ...mobileResponsiveStyles.mobileAppBar(theme),
      flexShrink: 0,
    },
    messagesContainer: {
      flex: 1,
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
    },
    messagesList: {
      flex: 1,
      overflow: 'auto',
      ...mobileResponsiveStyles.mobileList(theme),
      padding: theme.spacing(0.5),
    },
    messageInput: {
      ...mobileResponsiveStyles.mobileTextField(theme),
      flexShrink: 0,
      padding: theme.spacing(1),
      borderTop: `1px solid ${theme.palette.divider}`,
    },
    message: {
      ...mobileResponsiveStyles.mobileCard(theme),
      marginBottom: theme.spacing(0.5),
    },
    fab: {
      ...mobileResponsiveStyles.mobileFab(theme),
    },
  };

  if (isMobile) {
    return (
      <Box sx={styles.container}>
        {/* Mobile Header */}
        <AppBar position="static" sx={styles.header}>
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              onClick={() => setShowUserList(true)}
            >
              <Menu />
            </IconButton>
            <Box sx={{ display: 'flex', alignItems: 'center', flex: 1, ml: 1 }}>
              <Message sx={{ mr: 1 }} />
              <Typography variant="h6" noWrap>
                Family Chat
              </Typography>
              <Chip
                icon={isConnected ? <Wifi /> : <WifiOff />}
                label={isConnected ? 'Live' : 'Offline'}
                color={isConnected ? 'success' : 'error'}
                size="small"
                sx={{ ml: 2 }}
              />
            </Box>
            {onlineUsers.length > 0 && (
              <Badge badgeContent={onlineUsers.length} color="secondary">
                <IconButton
                  color="inherit"
                  onClick={() => setShowUserList(true)}
                >
                  <Avatar sx={{ width: 24, height: 24 }}>👥</Avatar>
                </IconButton>
              </Badge>
            )}
            <IconButton
              edge="end"
              color="inherit"
              onClick={() => setShowSettings(true)}
            >
              <MoreVert />
            </IconButton>
          </Toolbar>
        </AppBar>

        {/* Messages Area */}
        <Box sx={styles.messagesContainer}>
          <List sx={styles.messagesList}>
            {messages.map((message) => (
              <ListItem key={message.id} sx={styles.message}>
                <Avatar sx={{ mr: 1, width: 32, height: 32 }}>
                  {message.username.charAt(0).toUpperCase()}
                </Avatar>
                <ListItemText
                  primary={
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        flexWrap: 'wrap',
                      }}
                    >
                      <Typography
                        variant="subtitle2"
                        sx={{ fontSize: '0.9rem' }}
                      >
                        {message.username}
                      </Typography>
                      {message.emotion && (
                        <Chip
                          icon={<Psychology />}
                          label={message.emotion}
                          size="small"
                          sx={{ height: 20, fontSize: '0.7rem' }}
                        />
                      )}
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ fontSize: '0.7rem' }}
                      >
                        {new Date(message.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Typography>
                    </Box>
                  }
                  secondary={
                    message.messageType === 'audio' ? (
                      <Box sx={{ mt: 1 }}>
                        <AudioPlayer
                          audioUrl={message.audioUrl || ''}
                          duration={message.duration}
                          filename={`voice_message_${message.id}.mp3`}
                          messageId={message.id.toString()}
                        />
                      </Box>
                    ) : (
                      <Typography
                        variant="body2"
                        sx={{
                          fontSize: '0.9rem',
                          wordBreak: 'break-word',
                          mt: 0.5,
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
                      size="small"
                      onClick={() => deleteMessageMutation.mutate(message.id)}
                    >
                      <Delete sx={{ fontSize: 16 }} />
                    </IconButton>
                  </ListItemSecondaryAction>
                )}
              </ListItem>
            ))}

            {/* Typing indicators */}
            {isTyping.length > 0 && (
              <ListItem>
                <Avatar
                  sx={{ mr: 1, width: 32, height: 32, bgcolor: 'grey.400' }}
                >
                  ✍️
                </Avatar>
                <ListItemText
                  secondary={
                    <Typography variant="caption" fontStyle="italic">
                      {isTyping.join(', ')} typing...
                    </Typography>
                  }
                />
              </ListItem>
            )}

            <div ref={messagesEndRef} />
          </List>
        </Box>

        {/* Message Input */}
        <Paper sx={styles.messageInput} elevation={3}>
          <Grid container spacing={1} alignItems="center">
            <Grid xs={7}>
              <TextField
                fullWidth
                ref={messageInputRef}
                multiline
                maxRows={3}
                placeholder="Type a message..."
                value={newMessage}
                onChange={(e) => {
                  setNewMessage(e.target.value);
                  handleTyping();
                }}
                onKeyPress={handleKeyPress}
                variant="outlined"
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                  },
                }}
              />
            </Grid>
            <Grid xs={2}>
              <Tooltip title="Record voice message">
                <IconButton
                  onClick={() => setShowVoiceRecorder(true)}
                  color="primary"
                  sx={{
                    borderRadius: 3,
                    width: 40,
                    height: 40,
                    border: `1px solid ${theme.palette.primary.main}`,
                  }}
                >
                  <Mic sx={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>
            </Grid>
            <Grid xs={3}>
              <Button
                fullWidth
                variant="contained"
                onClick={handleSendMessage}
                disabled={!newMessage.trim() || sendMessageMutation.isPending}
                sx={{
                  borderRadius: 3,
                  height: 40,
                  minWidth: 'auto',
                }}
              >
                <Send sx={{ fontSize: 18 }} />
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* User List Drawer */}
        <SwipeableDrawer
          anchor="left"
          open={showUserList}
          onClose={() => setShowUserList(false)}
          onOpen={() => setShowUserList(true)}
        >
          <Box sx={{ width: 280, p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Online Users ({onlineUsers.length})
            </Typography>
            <List>
              {onlineUsers.map((user) => (
                <ListItem key={user.id}>
                  <Avatar sx={{ mr: 2, width: 32, height: 32 }}>
                    {user.username.charAt(0).toUpperCase()}
                  </Avatar>
                  <ListItemText
                    primary={user.username}
                    secondary={`Last seen: ${new Date(user.lastSeen).toLocaleTimeString()}`}
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        </SwipeableDrawer>

        {/* Settings Dialog */}
        <Dialog
          open={showSettings}
          onClose={() => setShowSettings(false)}
          fullWidth
          maxWidth="sm"
          aria-labelledby="mobile-settings-title"
        >
          <div ref={settingsDialogRef} tabIndex={-1}>
            <DialogTitle id="mobile-settings-title">Chat Settings</DialogTitle>
            <DialogContent>
              <TextField
                fullWidth
                label="Your Name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                variant="outlined"
                sx={{ mt: 1 }}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setShowSettings(false)}>Cancel</Button>
              <Button
                onClick={() => setShowSettings(false)}
                variant="contained"
              >
                Save
              </Button>
            </DialogActions>
          </div>
        </Dialog>

        {/* Username Required Dialog */}
        <Dialog
          open={showDialog}
          onClose={() => setShowDialog(false)}
          aria-labelledby="mobile-username-required"
        >
          <div ref={usernameDialogRef} tabIndex={-1}>
            <DialogTitle id="mobile-username-required">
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
                        src={URL.createObjectURL(audioBlob)}
                        type={audioBlob.type}
                      />
                      Your browser does not support audio playback.
                    </audio>
                  </Box>
                )}
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setShowVoiceRecorder(false)}>
                Cancel
              </Button>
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
      </Box>
    );
  }

  // Desktop/Tablet version - return original component with responsive enhancements
  return (
    <Box sx={{ p: isMobile ? 1 : isTablet ? 2 : 3, maxWidth: 800, mx: 'auto' }}>
      {/* Your existing desktop component code here with responsive styles applied */}
      <Typography
        variant="h4"
        gutterBottom
        sx={{
          ...mobileResponsiveStyles.mobileTypography(theme).h4,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Message />
        Family Messaging
        <Chip
          icon={isConnected ? <Wifi /> : <WifiOff />}
          label={isConnected ? 'Connected' : 'Disconnected'}
          color={isConnected ? 'success' : 'error'}
          size="small"
          variant="outlined"
        />
      </Typography>

      {/* Rest of desktop component... */}
      {/* (Include your existing FamilyMessaging component content here with responsive styles) */}
    </Box>
  );
};

export default MobileFamilyMessaging;
