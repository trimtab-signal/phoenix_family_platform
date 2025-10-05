import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Tabs,
  Tab,
  Card,
  CardContent,
  Chip,
  useTheme,
  Paper,
  Grid,
} from '@mui/material';
import {
  SmartToy,
  Psychology,
  Chat,
  Insights,
  Settings,
} from '@mui/icons-material';
import {
  EmotionAnalyzer,
  AIEnhancedChatbot,
  FamilyInsightsDashboard,
  AIStatusMonitor,
} from './index';
import { useAIStatus } from '../../api/hooks';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`ai-tabpanel-${index}`}
      aria-labelledby={`ai-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `ai-tab-${index}`,
    'aria-controls': `ai-tabpanel-${index}`,
  };
}

const AIHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const theme = useTheme();
  const { data: aiStatus } = useAIStatus();

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const getServiceStatusChip = () => {
    if (!aiStatus) {
      return <Chip label="Loading..." size="small" />;
    }

    const statusColors: Record<
      string,
      'success' | 'warning' | 'error' | 'default'
    > = {
      healthy: 'success',
      ready: 'success',
      active: 'success',
      degraded: 'warning',
      limited: 'warning',
      error: 'error',
      offline: 'error',
    };

    return (
      <Chip
        label={aiStatus.status.toUpperCase()}
        color={statusColors[aiStatus.status.toLowerCase()] || 'default'}
        size="small"
        sx={{ ml: 2 }}
      />
    );
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Paper
        elevation={2}
        sx={{
          p: 4,
          mb: 4,
          background: `linear-gradient(135deg, ${theme.palette.primary.main}20, ${theme.palette.secondary.main}20)`,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <SmartToy
              sx={{ fontSize: 48, color: theme.palette.primary.main, mr: 2 }}
            />
            <Box>
              <Typography variant="h3" component="h1" gutterBottom>
                AI Family Assistant Hub
              </Typography>
              <Typography variant="h6" color="text.secondary">
                Advanced AI-powered tools for family emotional intelligence and
                communication
              </Typography>
            </Box>
          </Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexDirection: 'column',
              gap: 1,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Service Status
            </Typography>
            {getServiceStatusChip()}
          </Box>
        </Box>
      </Paper>

      {/* Features Overview */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={1}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Psychology
                sx={{ fontSize: 40, color: theme.palette.primary.main, mb: 1 }}
              />
              <Typography variant="h6" gutterBottom>
                Emotion Analysis
              </Typography>
              <Typography variant="body2" color="text.secondary">
                AI-powered emotion detection and sentiment analysis
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={1}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Chat
                sx={{
                  fontSize: 40,
                  color: theme.palette.secondary.main,
                  mb: 1,
                }}
              />
              <Typography variant="h6" gutterBottom>
                Smart Chatbot
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Intelligent family assistant with emotion awareness
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={1}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Insights
                sx={{ fontSize: 40, color: theme.palette.success.main, mb: 1 }}
              />
              <Typography variant="h6" gutterBottom>
                Family Insights
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Deep analytics and personalized recommendations
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={1}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Settings
                sx={{ fontSize: 40, color: theme.palette.info.main, mb: 1 }}
              />
              <Typography variant="h6" gutterBottom>
                AI Status
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Monitor AI service health and capabilities
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Content with Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            aria-label="AI tools tabs"
            variant="fullWidth"
            sx={{
              '& .MuiTab-root': {
                fontSize: '1rem',
                fontWeight: 'medium',
              },
            }}
          >
            <Tab
              icon={<Psychology />}
              iconPosition="start"
              label="Emotion Analysis"
              {...a11yProps(0)}
            />
            <Tab
              icon={<Chat />}
              iconPosition="start"
              label="AI Chatbot"
              {...a11yProps(1)}
            />
            <Tab
              icon={<Insights />}
              iconPosition="start"
              label="Family Insights"
              {...a11yProps(2)}
            />
            <Tab
              icon={<Settings />}
              iconPosition="start"
              label="AI Status"
              {...a11yProps(3)}
            />
          </Tabs>
        </Box>

        <TabPanel value={activeTab} index={0}>
          <EmotionAnalyzer />
        </TabPanel>

        <TabPanel value={activeTab} index={1}>
          <AIEnhancedChatbot />
        </TabPanel>

        <TabPanel value={activeTab} index={2}>
          <FamilyInsightsDashboard />
        </TabPanel>

        <TabPanel value={activeTab} index={3}>
          <AIStatusMonitor />
        </TabPanel>
      </Card>

      {/* Footer Info */}
      <Paper elevation={1} sx={{ p: 3, mt: 4, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          All AI processing happens locally on your device. No personal data is
          sent to external servers.
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Powered by Hugging Face Transformers • Privacy-First AI •
          Family-Friendly Design
        </Typography>
      </Paper>
    </Container>
  );
};

export default AIHub;
