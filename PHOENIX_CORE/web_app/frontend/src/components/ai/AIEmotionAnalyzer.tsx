import React, { useState, useEffect } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { Psychology } from '@mui/icons-material';

interface AIEmotionAnalyzerProps {
  messageText: string;
  onEmotionChange?: (emotion: string) => void;
}

const AIEmotionAnalyzer: React.FC<AIEmotionAnalyzerProps> = ({
  messageText,
  onEmotionChange,
}) => {
  const [currentEmotion, setCurrentEmotion] = useState('🙂');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const theme = useTheme();

  // Simple emotion analysis based on keywords and tone
  const analyzeEmotion = (text: string): string => {
    if (!text.trim()) return '🙂';

    const lowerText = text.toLowerCase();

    // Positive emotions
    if (
      lowerText.includes('love') ||
      lowerText.includes('❤️') ||
      lowerText.includes('😍') ||
      lowerText.includes('great') ||
      lowerText.includes('awesome') ||
      lowerText.includes('amazing') ||
      lowerText.includes('happy') ||
      lowerText.includes('excited') ||
      lowerText.includes('yay')
    ) {
      return '😊';
    }

    // Angry/frustrated emotions
    if (
      lowerText.includes('hate') ||
      lowerText.includes('stupid') ||
      lowerText.includes('dumb') ||
      lowerText.includes('angry') ||
      lowerText.includes('mad') ||
      lowerText.includes('upset') ||
      lowerText.includes('😠') ||
      lowerText.includes('😡') ||
      lowerText.includes('frustrated')
    ) {
      return '😟';
    }

    // Sad emotions
    if (
      lowerText.includes('sad') ||
      lowerText.includes('cry') ||
      lowerText.includes('😢') ||
      lowerText.includes('😭') ||
      lowerText.includes('sorry') ||
      lowerText.includes('miss')
    ) {
      return '😢';
    }

    // Excited/playful emotions
    if (
      lowerText.includes('wow') ||
      lowerText.includes('cool') ||
      lowerText.includes('fun') ||
      lowerText.includes('play') ||
      lowerText.includes('game') ||
      lowerText.includes('🎮') ||
      lowerText.includes('🎉') ||
      lowerText.includes('🤩')
    ) {
      return '🤩';
    }

    // Question/confused
    if (
      lowerText.includes('?') ||
      lowerText.includes('what') ||
      lowerText.includes('how') ||
      lowerText.includes('why') ||
      lowerText.includes('confused') ||
      lowerText.includes('🤔')
    ) {
      return '🤔';
    }

    // Default neutral
    return '🙂';
  };

  useEffect(() => {
    if (messageText) {
      setIsAnalyzing(true);

      // Simulate analysis delay for visual feedback
      const timeout = setTimeout(() => {
        const emotion = analyzeEmotion(messageText);
        setCurrentEmotion(emotion);
        onEmotionChange?.(emotion);
        setIsAnalyzing(false);
      }, 300);

      return () => clearTimeout(timeout);
    } else {
      setCurrentEmotion('🙂');
      setIsAnalyzing(false);
    }
  }, [messageText, onEmotionChange]);

  return (
    <Box
      sx={{
        position: 'absolute',
        top: 8,
        right: 8,
        width: 40,
        height: 40,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'rgba(255, 255, 255, 0.9)',
        border: `2px solid ${theme.palette.primary.light}`,
        boxShadow: 2,
        zIndex: 10,
        transition: 'all 0.3s ease',
        transform: isAnalyzing ? 'scale(1.1)' : 'scale(1)',
        animation: isAnalyzing ? 'pulse 0.5s infinite' : 'none',
      }}
    >
      <Typography
        variant="h4"
        sx={{
          fontSize: '1.5rem',
          lineHeight: 1,
          filter: isAnalyzing ? 'blur(1px)' : 'none',
          transition: 'filter 0.3s ease',
        }}
      >
        {currentEmotion}
      </Typography>

      {isAnalyzing && (
        <Box
          sx={{
            position: 'absolute',
            top: -2,
            right: -2,
            width: 12,
            height: 12,
            borderRadius: '50%',
            bgcolor: theme.palette.primary.main,
            animation: 'spin 1s linear infinite',
          }}
        />
      )}
    </Box>
  );
};

export default AIEmotionAnalyzer;
