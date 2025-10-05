import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  IconButton,
  Typography,
  LinearProgress,
  Tooltip,
  Paper,
} from '@mui/material';
import {
  PlayArrow,
  Pause,
  VolumeUp,
  VolumeOff,
  Download,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';

interface AudioPlayerProps {
  audioUrl: string;
  duration?: number;
  filename?: string;
  messageId?: string;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({
  audioUrl,
  duration,
  filename,
  messageId,
  onPlay,
  onPause,
  onEnded,
}) => {
  const theme = useTheme();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(duration || 0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      setAudioDuration(audio.duration);
      setIsLoading(false);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      onEnded?.();
    };

    const handleError = () => {
      setError('Failed to load audio');
      setIsLoading(false);
    };

    const handleCanPlay = () => {
      setIsLoading(false);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audio.addEventListener('canplay', handleCanPlay);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('canplay', handleCanPlay);
    };
  }, [audioUrl, onEnded]);

  const togglePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
        onPause?.();
      } else {
        await audio.play();
        setIsPlaying(true);
        onPlay?.();
      }
    } catch (err) {
      console.error('Error playing audio:', err);
      setError('Failed to play audio');
    }
  };

  const handleSeek = (event: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const percentage = clickX / rect.width;
    const newTime = percentage * audioDuration;

    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isMuted) {
      audio.volume = volume;
      setIsMuted(false);
    } else {
      audio.volume = 0;
      setIsMuted(true);
    }
  };

  const handleVolumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(event.target.value);
    const audio = audioRef.current;

    setVolume(newVolume);
    if (audio) {
      audio.volume = newVolume;
    }

    if (newVolume > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  const formatTime = (time: number): string => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = audioUrl;
    link.download = filename || 'voice_message.webm';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (error) {
    return (
      <Paper
        elevation={1}
        sx={{
          p: 2,
          bgcolor: theme.palette.error.light,
          color: theme.palette.error.contrastText,
          borderRadius: 2,
        }}
      >
        <Typography variant="body2">🎵 {error}</Typography>
      </Paper>
    );
  }

  const progress = audioDuration > 0 ? (currentTime / audioDuration) * 100 : 0;

  return (
    <Paper
      elevation={1}
      sx={{
        p: 2,
        bgcolor: theme.palette.background.paper,
        borderRadius: 2,
        border: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {/* Play/Pause Button */}
        <Tooltip title={isPlaying ? 'Pause' : 'Play'}>
          <IconButton
            onClick={togglePlayPause}
            disabled={isLoading}
            sx={{
              bgcolor: isPlaying
                ? theme.palette.primary.main
                : theme.palette.grey[300],
              color: isPlaying ? 'white' : theme.palette.text.primary,
              '&:hover': {
                bgcolor: isPlaying
                  ? theme.palette.primary.dark
                  : theme.palette.grey[400],
              },
            }}
          >
            {isLoading ? (
              <Box sx={{ width: 24, height: 24 }}>
                <LinearProgress sx={{ borderRadius: 1 }} />
              </Box>
            ) : isPlaying ? (
              <Pause />
            ) : (
              <PlayArrow />
            )}
          </IconButton>
        </Tooltip>

        {/* Progress Bar */}
        <Box
          sx={{
            flex: 1,
            mx: 1,
            cursor: 'pointer',
            position: 'relative',
          }}
          onClick={handleSeek}
        >
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              height: 6,
              borderRadius: 3,
              bgcolor: theme.palette.grey[300],
              '& .MuiLinearProgress-bar': {
                bgcolor: theme.palette.primary.main,
                borderRadius: 3,
              },
            }}
          />
        </Box>

        {/* Time Display */}
        <Typography
          variant="caption"
          sx={{ minWidth: 60, textAlign: 'center' }}
        >
          {formatTime(currentTime)} / {formatTime(audioDuration)}
        </Typography>

        {/* Volume Control */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Tooltip title={isMuted ? 'Unmute' : 'Mute'}>
            <IconButton size="small" onClick={toggleMute}>
              {isMuted ? <VolumeOff /> : <VolumeUp />}
            </IconButton>
          </Tooltip>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            style={{
              width: 60,
              height: 4,
              cursor: 'pointer',
              accentColor: theme.palette.primary.main,
            }}
          />
        </Box>

        {/* Download Button */}
        <Tooltip title="Download audio">
          <IconButton size="small" onClick={handleDownload}>
            <Download />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        style={{ display: 'none' }}
      >
        <source src={audioUrl} type="audio/mpeg" />
        <source src={audioUrl} type="audio/webm" />
        <source src={audioUrl} type="audio/wav" />
        <source src={audioUrl} type="audio/ogg" />
        Your browser does not support audio playback.
      </audio>
    </Paper>
  );
};

export default AudioPlayer;
