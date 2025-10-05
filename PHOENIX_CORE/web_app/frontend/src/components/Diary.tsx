import React, { useState, useEffect, useRef } from 'react';
/**
 * ==================================================================================
 * 🔥 PHOENIX UI: DIARY COMPONENT — EPIC HEADER 🔥
 * ==================================================================================
 * Personal Diary UI component with lightweight MediaRecorder integration. This
 * component is intentionally pragmatic and focused on user privacy and UX.
 *
 * BRUTALLY HONEST COMMENT:
 * - The Diary component mixes UI and upload logic for simplicity. Consider
 *   extracting upload helpers and tests to reduce surface area.
 * - MediaRecorder behavior varies across browsers; Playwright tests should
 *   simulate blobs rather than relying on real devices in CI.
 * ==================================================================================
 */
import {
  Box,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  CardActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Fab,
  Tooltip,
  Paper,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Chip,
} from '@mui/material';

// SelectChangeEvent is a type exported from the Select module in MUI
import type { SelectChangeEvent } from '@mui/material/Select';
import {
  Add,
  Mic,
  MicOff,
  Stop,
  PlayArrow,
  Pause,
  Upload,
  Chat,
  Edit,
  Delete,
  Save,
  Close,
  Mood,
  Tag,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import AudioPlayer from './AudioPlayer';
import { useAppStore } from '../store/appStore';

interface DiaryEntry {
  id: number;
  title: string;
  content: string;
  mood?: string;
  tags?: string;
  voice_recording_id?: number;
  voice_recording_url?: string;
  attachments?: string;
  is_private: boolean;
  created_at: string;
  updated_at: string;
}

interface DiaryProps {
  userId: number;
}

const Diary: React.FC<DiaryProps> = ({ userId }) => {
  const theme = useTheme();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingEntry, setEditingEntry] = useState<DiaryEntry | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatEntry, setChatEntry] = useState<DiaryEntry | null>(null);
  const [chatMessage, setChatMessage] = useState('');
  const [chatResponse, setChatResponse] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [isPrivate, setIsPrivate] = useState(true);

  // Voice recording state
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const [voiceRecordingId, setVoiceRecordingId] = useState<number | null>(null);
  // Dual recorder modes: 'ai' = word-vomit for analysis, 'plain' = simple recorder
  const [recorderMode, setRecorderMode] = useState<'ai' | 'plain'>('ai');
  const [aiMode, setAiMode] = useState<'cloud' | 'local'>('cloud');
  const [analysisResult, setAnalysisResult] = useState<{
    summary: string;
    highlights: string[];
  } | null>(null);
  const [modelUploaded, setModelUploaded] = useState(false);
  const kidMode = useAppStore((state) => state.kidMode);

  // File upload state
  const [attachments, setAttachments] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const moods = [
    'Happy',
    'Sad',
    'Angry',
    'Anxious',
    'Excited',
    'Calm',
    'Frustrated',
    'Grateful',
    'Confused',
    'Motivated',
    'Tired',
    'Peaceful',
  ];

  useEffect(() => {
    loadDiaryEntries();
  }, [userId]);

  const loadDiaryEntries = async () => {
    try {
      const response = await fetch(`/api/diary/${userId}`);
      const data = await response.json();
      if (data.success) {
        setEntries(data.entries);
      }
    } catch (error) {
      console.error('Failed to load diary entries:', error);
    }
  };

  const handleSaveEntry = async () => {
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('content', content);
      formData.append('mood', mood);
      formData.append('tags', JSON.stringify(tags));
      // Ensure backend receives an integer-like string for compatibility with API validation
      const userIdInt = Number.isInteger(userId)
        ? userId
        : parseInt(String(userId), 10) || 0;
      formData.append('user_id', userIdInt.toString());
      // Some legacy endpoints expect camelCase 'userId' so include it as well
      formData.append('userId', userIdInt.toString());
      formData.append('is_private', isPrivate.toString());

      if (voiceRecordingId) {
        formData.append('voice_recording_id', voiceRecordingId.toString());
      }

      if (attachments.length > 0) {
        formData.append(
          'attachments',
          JSON.stringify(attachments.map((f) => f.name))
        );
      }

      const url = editingEntry ? `/api/diary/${editingEntry.id}` : '/api/diary';
      const method = editingEntry ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        body: formData,
      });

      const data = await response.json();
      if (data.success) {
        await loadDiaryEntries();
        handleCloseDialog();
      }
    } catch (error) {
      console.error('Failed to save diary entry:', error);
    }
  };

  const handleEditEntry = (entry: DiaryEntry) => {
    setEditingEntry(entry);
    setTitle(entry.title);
    setContent(entry.content);
    setMood(entry.mood || '');
    setTags(entry.tags ? JSON.parse(entry.tags) : []);
    setIsPrivate(entry.is_private);
    setVoiceRecordingId(entry.voice_recording_id || null);
    setOpenDialog(true);
  };

  const handleDeleteEntry = async (entryId: number) => {
    if (window.confirm('Are you sure you want to delete this diary entry?')) {
      try {
        const response = await fetch(`/api/diary/${entryId}`, {
          method: 'DELETE',
        });
        const data = await response.json();
        if (data.success) {
          await loadDiaryEntries();
        }
      } catch (error) {
        console.error('Failed to delete diary entry:', error);
      }
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingEntry(null);
    setTitle('');
    setContent('');
    setMood('');
    setTags([]);
    setTagInput('');
    setIsPrivate(true);
    setVoiceRecordingId(null);
    setAudioBlob(null);
    setAttachments([]);
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  // Voice recording functions
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioBlob(blob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingError(null);
      setAnalysisResult(null);

      // Start timer
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      setRecordingError(
        'Failed to access microphone. Please check permissions.'
      );
      console.error('Recording error:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    }
  };

  const uploadVoiceRecording = async () => {
    if (kidMode) {
      console.warn(
        'Voice upload attempted while kidMode is enabled; action blocked.'
      );
      return;
    }
    if (!audioBlob) return;

    try {
      const formData = new FormData();
      const filename = `diary_voice_${Date.now()}.webm`;
      formData.append('file', audioBlob, filename);
      // backend expects both username and userId; provide a safe default username
      const username = `user_${userId}`;
      formData.append('username', username);
      // normalize user id for backend (both snake_case and camelCase)
      const userIdInt2 = Number.isInteger(userId)
        ? userId
        : parseInt(String(userId), 10) || 0;
      formData.append('user_id', userIdInt2.toString());
      formData.append('userId', userIdInt2.toString());
      formData.append('duration', recordingTime.toString());

      const response = await fetch('/api/messages/audio', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      // backend may return either { success: true, audio_id } or { audioId, audioUrl }
      const audioId =
        data.audio_id ?? data.audioId ?? data.audioId ?? data.audioId;
      if (data.success || audioId) {
        // normalize and set the id
        if (audioId) setVoiceRecordingId(audioId);
        setShowVoiceRecorder(false);
        setRecordingTime(0);
      }
    } catch (error) {
      console.error('Failed to upload voice recording:', error);
    }
  };

  const analyzeVoiceRecording = async () => {
    if (kidMode) {
      console.warn(
        'Voice analysis attempted while kidMode is enabled; action blocked.'
      );
      return;
    }
    if (!audioBlob) return;
    try {
      const formData = new FormData();
      const filename = `diary_wordvomit_${Date.now()}.webm`;
      formData.append('file', audioBlob, filename);
      // ensure integer-like user id for model upload
      const userIdForModel = Number.isInteger(userId)
        ? userId
        : parseInt(String(userId), 10) || 0;
      formData.append('user_id', userIdForModel.toString());
      formData.append('userId', userIdForModel.toString());
      formData.append('mode', aiMode); // 'local' or 'cloud'

      const response = await fetch('/api/audio/analyze', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (data.success) {
        setAnalysisResult({
          summary: data.summary,
          highlights: data.highlights || [],
        });
        // If backend created/stored an audio record, set voiceRecordingId
        if (data.audio_id) setVoiceRecordingId(data.audio_id);
      } else {
        setRecordingError('Analysis failed');
      }
    } catch (error) {
      console.error('Failed to analyze voice recording:', error);
      setRecordingError('Failed to analyze voice recording');
    }
  };

  const handleModelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (kidMode) {
      console.warn(
        'Model upload attempted while kidMode is enabled; action blocked.'
      );
      return;
    }
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    try {
      const formData = new FormData();
      formData.append('file', file, file.name);
      const userIdForAnalyze = Number.isInteger(userId)
        ? userId
        : parseInt(String(userId), 10) || 0;
      formData.append('user_id', userIdForAnalyze.toString());
      formData.append('userId', userIdForAnalyze.toString());

      const res = await fetch('/api/models/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setModelUploaded(true);
      } else {
        console.error('Model upload failed', data);
      }
    } catch (err) {
      console.error('Model upload error', err);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (kidMode) {
      console.warn('Attachment upload blocked by kidMode');
      return;
    }
    const files = event.target.files;
    if (files) {
      setAttachments(Array.from(files));
    }
  };

  const handleChatWithEntry = (entry: DiaryEntry) => {
    setChatEntry(entry);
    setChatOpen(true);
    setChatMessage('');
    setChatResponse('');
  };

  const sendChatMessage = async () => {
    if (!chatEntry || !chatMessage.trim()) return;

    try {
      const formData = new FormData();
      formData.append('message', chatMessage);
      const userIdForChat = Number.isInteger(userId)
        ? userId
        : parseInt(String(userId), 10) || 0;
      formData.append('user_id', userIdForChat.toString());
      formData.append('userId', userIdForChat.toString());

      const response = await fetch(`/api/diary/${chatEntry.id}/chat`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (data.success) {
        setChatResponse(data.response);
      }
    } catch (error) {
      console.error('Failed to send chat message:', error);
      setChatResponse('Sorry, I encountered an error. Please try again.');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          📔 Personal Diary
        </Typography>
        <Fab
          color="primary"
          aria-label="add entry"
          onClick={() => setOpenDialog(true)}
          sx={{ boxShadow: theme.shadows[4] }}
        >
          <Add />
        </Fab>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
        {entries.map((entry) => (
          <Box key={entry.id} sx={{ flex: '1 1 300px', maxWidth: '400px' }}>
            <Card
              sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}
            >
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography
                  variant="h6"
                  component="h2"
                  sx={{ mb: 1, fontWeight: 'bold' }}
                >
                  {entry.title}
                </Typography>

                {entry.mood && (
                  <Chip
                    icon={<Mood />}
                    label={entry.mood}
                    size="small"
                    sx={{ mb: 1 }}
                    color="primary"
                    variant="outlined"
                  />
                )}

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2 }}
                >
                  {entry.content.substring(0, 150)}...
                </Typography>

                {entry.tags && JSON.parse(entry.tags).length > 0 && (
                  <Box sx={{ mb: 2 }}>
                    {JSON.parse(entry.tags).map((tag: string) => (
                      <Chip
                        key={tag}
                        label={tag}
                        size="small"
                        sx={{ mr: 0.5, mb: 0.5 }}
                        variant="outlined"
                      />
                    ))}
                  </Box>
                )}

                {entry.voice_recording_url && (
                  <Box sx={{ mb: 2 }}>
                    <Typography
                      variant="body2"
                      sx={{ mb: 1, fontWeight: 'bold' }}
                    >
                      🎵 Voice Recording
                    </Typography>
                    <AudioPlayer audioUrl={entry.voice_recording_url} />
                  </Box>
                )}

                <Typography variant="caption" color="text.secondary">
                  {formatDate(entry.created_at)}
                </Typography>
              </CardContent>

              <CardActions sx={{ justifyContent: 'space-between' }}>
                <Box>
                  <Tooltip title="Chat with AI about this entry">
                    <IconButton
                      size="small"
                      onClick={() => handleChatWithEntry(entry)}
                    >
                      <Chat />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Edit entry">
                    <IconButton
                      size="small"
                      onClick={() => handleEditEntry(entry)}
                    >
                      <Edit />
                    </IconButton>
                  </Tooltip>
                </Box>
                <Tooltip title="Delete entry">
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleDeleteEntry(entry.id)}
                  >
                    <Delete />
                  </IconButton>
                </Tooltip>
              </CardActions>
            </Card>
          </Box>
        ))}
      </Box>

      {/* Create/Edit Entry Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {editingEntry ? 'Edit Diary Entry' : 'New Diary Entry'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Title"
              value={title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setTitle(e.target.value)
              }
              fullWidth
              required
            />

            <TextField
              label="Content"
              value={content}
              onChange={(
                e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
              ) => setContent(e.target.value)}
              multiline
              rows={6}
              fullWidth
              placeholder="Write your thoughts here..."
            />

            <FormControl fullWidth>
              <InputLabel>Mood</InputLabel>
              <Select
                value={mood}
                onChange={(e: SelectChangeEvent) =>
                  setMood(e.target.value as string)
                }
                label="Mood"
              >
                {moods.map((moodOption) => (
                  <MenuItem key={moodOption} value={moodOption}>
                    {moodOption}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Tags
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <TextField
                  size="small"
                  placeholder="Add a tag"
                  value={tagInput}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setTagInput(e.target.value)
                  }
                  onKeyPress={(e: React.KeyboardEvent<HTMLInputElement>) =>
                    e.key === 'Enter' && handleAddTag()
                  }
                />
                <Button variant="outlined" onClick={handleAddTag}>
                  Add
                </Button>
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {tags.map((tag) => (
                  <Chip
                    key={tag}
                    label={tag}
                    size="small"
                    onDelete={() => handleRemoveTag(tag)}
                  />
                ))}
              </Box>
            </Box>

            {/* Voice Recording Section with AI/plain modes */}
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Voice Recording
              </Typography>
              <Box
                sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1 }}
              >
                <Button
                  variant={recorderMode === 'ai' ? 'contained' : 'outlined'}
                  onClick={() => setRecorderMode('ai')}
                  startIcon={<Mic />}
                >
                  AI Recorder
                </Button>
                <Button
                  variant={recorderMode === 'plain' ? 'contained' : 'outlined'}
                  onClick={() => setRecorderMode('plain')}
                  startIcon={<MicOff />}
                >
                  Plain Recorder
                </Button>
              </Box>

              {/* AI mode toggle and optional model upload */}
              {recorderMode === 'ai' && (
                <Box
                  sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1 }}
                >
                  <FormControl size="small">
                    <InputLabel>AI Mode</InputLabel>
                    <Select
                      value={aiMode}
                      label="AI Mode"
                      onChange={(e: SelectChangeEvent) =>
                        setAiMode(e.target.value as 'cloud' | 'local')
                      }
                      sx={{ minWidth: 140 }}
                    >
                      <MenuItem value="cloud">Cloud AI</MenuItem>
                      <MenuItem value="local">Local Model</MenuItem>
                    </Select>
                  </FormControl>

                  <input
                    type="file"
                    accept=".bin,.pt,.onnx,.zip"
                    onChange={handleModelUpload}
                    style={{ display: 'none' }}
                    id="model-upload"
                  />
                  <label htmlFor="model-upload">
                    <Button
                      component="span"
                      variant="outlined"
                      startIcon={<Upload />}
                    >
                      Upload Local Model
                    </Button>
                  </label>
                  {modelUploaded && (
                    <Typography variant="caption" color="success.main">
                      Local model uploaded
                    </Typography>
                  )}
                </Box>
              )}

              {!voiceRecordingId ? (
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <Button
                    variant="outlined"
                    startIcon={isRecording ? <Stop /> : <PlayArrow />}
                    onClick={isRecording ? stopRecording : startRecording}
                    color={isRecording ? 'error' : 'primary'}
                  >
                    {isRecording
                      ? 'Stop Recording'
                      : isRecording === false
                        ? 'Start Recording'
                        : 'Record'}
                  </Button>
                  {isRecording && (
                    <Typography variant="body2" color="error">
                      Recording: {Math.floor(recordingTime / 60)}:
                      {(recordingTime % 60).toString().padStart(2, '0')}
                    </Typography>
                  )}
                  {audioBlob && !isRecording && (
                    <>
                      {recorderMode === 'ai' ? (
                        <>
                          <Button
                            variant="contained"
                            onClick={analyzeVoiceRecording}
                            startIcon={<Chat />}
                          >
                            Analyze (AI)
                          </Button>
                          <Button
                            variant="outlined"
                            onClick={uploadVoiceRecording}
                          >
                            Upload Recording
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="contained"
                          onClick={uploadVoiceRecording}
                        >
                          Upload Recording
                        </Button>
                      )}
                    </>
                  )}
                </Box>
              ) : (
                <Typography variant="body2" color="success.main">
                  ✓ Voice recording attached
                </Typography>
              )}

              {analysisResult && (
                <Paper sx={{ p: 2, mt: 1 }}>
                  <Typography variant="subtitle2">
                    AI Analysis Summary
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    {analysisResult.summary}
                  </Typography>
                  {analysisResult.highlights.length > 0 && (
                    <Box>
                      <Typography variant="caption">Highlights:</Typography>
                      <List>
                        {analysisResult.highlights.map((h, i) => (
                          <ListItem key={i} sx={{ py: 0 }}>
                            <ListItemText primary={h} />
                          </ListItem>
                        ))}
                      </List>
                    </Box>
                  )}
                </Paper>
              )}

              {recordingError && (
                <Typography variant="body2" color="error">
                  {recordingError}
                </Typography>
              )}
            </Box>

            {/* File Upload Section */}
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Attachments
              </Typography>
              <input
                type="file"
                multiple
                ref={fileInputRef}
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              <Button
                variant="outlined"
                startIcon={<Upload />}
                onClick={() => fileInputRef.current?.click()}
              >
                Upload Files
              </Button>
              {attachments.length > 0 && (
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {attachments.length} file(s) selected
                </Typography>
              )}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSaveEntry} variant="contained">
            {editingEntry ? 'Update' : 'Save'} Entry
          </Button>
        </DialogActions>
      </Dialog>

      {/* AI Chat Dialog */}
      <Dialog
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>💬 Chat about "{chatEntry?.title}"</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Ask me anything about your diary entry. I can help you reflect,
              gain insights, or explore your thoughts.
            </Typography>

            <TextField
              label="Your message"
              value={chatMessage}
              onChange={(
                e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
              ) => setChatMessage(e.target.value)}
              fullWidth
              multiline
              rows={3}
              sx={{ mb: 2 }}
            />

            <Button
              variant="contained"
              onClick={sendChatMessage}
              disabled={!chatMessage.trim()}
              sx={{ mb: 2 }}
            >
              Send Message
            </Button>

            {chatResponse && (
              <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                <Typography
                  variant="subtitle2"
                  sx={{ mb: 1, fontWeight: 'bold' }}
                >
                  AI Response:
                </Typography>
                <Typography variant="body1">{chatResponse}</Typography>
              </Paper>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setChatOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Diary;
