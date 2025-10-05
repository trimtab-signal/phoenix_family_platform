import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Tabs,
  Tab,
  Paper,
  Typography,
  useTheme,
} from '@mui/material';
import {
  Dashboard,
  Message,
  Psychology,
  AttachMoney,
  SmartToy,
  Schedule,
  EmojiEvents,
  Analytics,
  SupportAgent,
  Games,
  Book,
  Favorite,
  Work,
  FamilyRestroom,
} from '@mui/icons-material';

// Import individual app components
import FamilyMessaging from './FamilyMessaging';
import MobileFamilyMessaging from './MobileFamilyMessaging';
import ExpenseManager from './ExpenseManager';
import EmotionTracker from './EmotionTracker';
import AIEmotionAnalyzer from './AIEmotionAnalyzer';
import RelationshipDashboard from './RelationshipDashboard';
import WorkLifeBalance from './WorkLifeBalance';
import FamilyHarmony from './FamilyHarmony';
import { useFeatureToggles } from '../FeatureToggleContext';
import EmotionAnalyzer from './ai/EmotionAnalyzer';
import AIEnhancedChatbot from './ai/AIEnhancedChatbot';
import FamilyInsightsDashboard from './ai/FamilyInsightsDashboard';
import AIStatusMonitor from './ai/AIStatusMonitor';
import Diary from './Diary';
import SmartScheduler from './SmartScheduler';
import { useResponsive } from '../styles/mobileResponsive';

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
      id={`family-tabpanel-${index}`}
      aria-labelledby={`family-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 0 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `family-tab-${index}`,
    'aria-controls': `family-tabpanel-${index}`,
  };
}

// Individual app components (placeholders for now)
const FamilyDashboard: React.FC = () => (
  <Box sx={{ p: 3 }}>
    <Typography
      variant="h4"
      gutterBottom
      sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
    >
      <Dashboard /> Family Dashboard
    </Typography>
    <Typography variant="body1">
      Welcome to your family dashboard! Here you can see an overview of all
      family activities, recent messages, expense summaries, and emotional
      insights.
    </Typography>
  </Box>
);

const EmotionTrackerTab: React.FC = () => <EmotionTracker />;

const ADHDSupport: React.FC = () => (
  <Box sx={{ p: 3 }}>
    <Typography
      variant="h4"
      gutterBottom
      sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
    >
      <SupportAgent /> ADHD Support Tools
    </Typography>
    <Typography variant="body1">
      Specialized tools and features to support family members with ADHD,
      including focus timers, task breakdown, and sensory-friendly interfaces.
    </Typography>
  </Box>
);

const FamilyRewards: React.FC = () => (
  <Box sx={{ p: 3 }}>
    <Typography
      variant="h4"
      gutterBottom
      sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
    >
      <EmojiEvents /> Family Rewards
    </Typography>
    <Typography variant="body1">
      Achievement system for family goals, chores, and positive behaviors. Track
      progress and celebrate successes together.
    </Typography>
  </Box>
);

const ImpactTracker: React.FC = () => (
  <Box sx={{ p: 3 }}>
    <Typography
      variant="h4"
      gutterBottom
      sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
    >
      <Analytics /> Impact Tracker
    </Typography>
    <Typography variant="body1">
      Analyze family dynamics, communication patterns, and emotional well-being
      over time.
    </Typography>
  </Box>
);

const FamilyGames: React.FC = () => (
  <Box sx={{ p: 3 }}>
    <Typography
      variant="h4"
      gutterBottom
      sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
    >
      <Games /> Educational Games
    </Typography>
    <Typography variant="body1">
      Fun, educational games designed for family bonding and learning. Includes
      sensory-friendly options and achievement tracking.
    </Typography>
  </Box>
);

export const EnhancedMainContent: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const theme = useTheme();
  const { isMobile } = useResponsive();
  const { flags } = useFeatureToggles();

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // Use mobile messaging component on mobile devices
  const MessagingComponent = isMobile ? MobileFamilyMessaging : FamilyMessaging;

  // Define all possible tabs with their feature flags
  const allTabs = [
    {
      label: 'Dashboard',
      icon: <Dashboard />,
      component: <FamilyDashboard />,
      feature: null,
    },
    {
      label: 'Messaging',
      icon: <Message />,
      component: <MessagingComponent />,
      feature: 'messaging',
    },
    {
      label: 'Diary',
      icon: <Book />,
      component: <Diary userId={1} />,
      feature: null,
    }, // TODO: Get actual user ID from auth
    {
      label: 'Emotions',
      icon: <Psychology />,
      component: <EmotionTrackerTab />,
      feature: 'emotion_tracker',
    },
    {
      label: 'AI Analysis',
      icon: <SmartToy />,
      component: <AIEmotionAnalyzer />,
      feature: null,
    },
    {
      label: 'Expenses',
      icon: <AttachMoney />,
      component: <ExpenseManager />,
      feature: null,
    },
    {
      label: 'AI Assistant',
      icon: <SmartToy />,
      component: <AIEnhancedChatbot />,
      feature: null,
    },
    {
      label: 'AI Insights',
      icon: <Analytics />,
      component: <FamilyInsightsDashboard />,
      feature: null,
    },
    {
      label: 'Scheduler',
      icon: <Schedule />,
      component: <SmartScheduler />,
      feature: null,
    },
    {
      label: 'ADHD Support',
      icon: <SupportAgent />,
      component: <ADHDSupport />,
      feature: null,
    },
    {
      label: 'Rewards',
      icon: <EmojiEvents />,
      component: <FamilyRewards />,
      feature: null,
    },
    {
      label: 'Impact',
      icon: <Analytics />,
      component: <ImpactTracker />,
      feature: null,
    },
    {
      label: 'Games',
      icon: <Games />,
      component: <FamilyGames />,
      feature: 'games',
    },
    {
      label: 'AI Status',
      icon: <SmartToy />,
      component: <AIStatusMonitor />,
      feature: null,
    },
    // New marriage/work/family harmony modules
    {
      label: 'Relationships',
      icon: <Favorite />,
      component: <RelationshipDashboard />,
      feature: 'relationship_dashboard',
    },
    {
      label: 'Work-Life',
      icon: <Work />,
      component: <WorkLifeBalance />,
      feature: 'work_life_balance',
    },
    {
      label: 'Family Harmony',
      icon: <FamilyRestroom />,
      component: <FamilyHarmony />,
      feature: 'shared_goals',
    },
  ];

  // Filter tabs based on feature flags (show if feature is null or enabled)
  const tabConfig = allTabs.filter((tab) => !tab.feature || flags[tab.feature]);

  // Reset tab value if current tab is no longer available
  useEffect(() => {
    if (tabValue >= tabConfig.length) {
      setTabValue(0);
    }
  }, [tabConfig.length, tabValue]);

  return (
    <Container maxWidth="xl" sx={{ mt: 2, mb: 4 }}>
      <Box
        sx={{
          background: `linear-gradient(135deg, ${theme.palette.primary.main}15 0%, ${theme.palette.secondary.main}15 100%)`,
          borderRadius: 3,
          p: 3,
          mb: 3,
        }}
      >
        <Typography
          variant="h3"
          align="center"
          gutterBottom
          sx={{
            background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 90%)`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 800,
          }}
        >
          🚀 Phoenix Family Platform
        </Typography>
        <Typography variant="h6" align="center" color="text.secondary">
          Unified family management with AI-powered insights and seamless
          communication
        </Typography>
      </Box>

      <Paper sx={{ width: '100%', borderRadius: 3, overflow: 'hidden' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            aria-label="family platform tabs"
            sx={{
              '& .MuiTabs-indicator': {
                height: 3,
                borderRadius: '3px 3px 0 0',
              },
              '& .MuiTab-root': {
                minHeight: 72,
                textTransform: 'none',
                fontWeight: 600,
              },
            }}
          >
            {tabConfig.map((tab, index) => (
              <Tab
                key={index}
                icon={tab.icon}
                label={tab.label}
                iconPosition="start"
                sx={{
                  '& .MuiSvgIcon-root': {
                    mr: 1,
                  },
                }}
                {...a11yProps(index)}
              />
            ))}
          </Tabs>
        </Box>

        {tabConfig.map((tab, index) => (
          <TabPanel key={index} value={tabValue} index={index}>
            {tab.component}
          </TabPanel>
        ))}
      </Paper>
    </Container>
  );
};

export default EnhancedMainContent;
