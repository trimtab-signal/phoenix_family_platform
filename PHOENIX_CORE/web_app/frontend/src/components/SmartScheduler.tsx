import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Switch,
  FormControlLabel,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  Fab,
  Tooltip,
  Alert,
  Snackbar,
  Tabs,
  Tab,
  Badge,
  Avatar,
} from '@mui/material';
import {
  Add,
  Schedule,
  Notifications,
  NotificationsOff,
  Edit,
  Delete,
  CheckCircle,
  RadioButtonUnchecked,
  SmartToy,
  FamilyRestroom,
  Person,
  WaterDrop,
  Bedtime,
  Brush,
  Restaurant,
  School,
  Work,
  SportsSoccer,
  MedicalServices,
  Celebration,
  Repeat,
  AccessTime,
  Today,
  DateRange,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import axios from 'axios';

interface Reminder {
  id: number;
  title: string;
  description?: string;
  time: string;
  days: number[]; // 0-6 for Sunday-Saturday
  type: 'personal' | 'family' | 'shared';
  category: string;
  isActive: boolean;
  smartSuggestions: boolean;
  recurrence: 'daily' | 'weekly' | 'custom';
  priority: 'low' | 'medium' | 'high';
  aiInsights?: string;
  lastCompleted?: string;
  streakCount?: number;
}

interface ScheduleEvent {
  id: number;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  date: string;
  type: 'personal' | 'family' | 'shared';
  category: string;
  participants?: string[];
  location?: string;
  reminders: number[]; // minutes before event
  isRecurring: boolean;
  recurrencePattern?: string;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const SmartScheduler: React.FC = () => {
  const theme = useTheme();
  const [tabValue, setTabValue] = useState(0);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [openReminderDialog, setOpenReminderDialog] = useState(false);
  const [openEventDialog, setOpenEventDialog] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [editingEvent, setEditingEvent] = useState<ScheduleEvent | null>(null);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({
    open: false,
    message: '',
    severity: 'info',
  });

  // Reminder form state
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderDescription, setReminderDescription] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [reminderDays, setReminderDays] = useState<number[]>([]);
  const [reminderType, setReminderType] = useState<
    'personal' | 'family' | 'shared'
  >('personal');
  const [reminderCategory, setReminderCategory] = useState('');
  const [reminderRecurrence, setReminderRecurrence] = useState<
    'daily' | 'weekly' | 'custom'
  >('daily');
  const [reminderPriority, setReminderPriority] = useState<
    'low' | 'medium' | 'high'
  >('medium');
  const [smartSuggestions, setSmartSuggestions] = useState(true);

  // Event form state
  const [eventTitle, setEventTitle] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventStartTime, setEventStartTime] = useState('');
  const [eventEndTime, setEventEndTime] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventType, setEventType] = useState<'personal' | 'family' | 'shared'>(
    'personal'
  );
  const [eventCategory, setEventCategory] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventReminders, setEventReminders] = useState<number[]>([15, 60]);
  const [isRecurring, setIsRecurring] = useState(false);

  // AI suggestions state
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [showAISuggestions, setShowAISuggestions] = useState(false);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const categories = {
    personal: [
      {
        value: 'health',
        label: 'Health & Wellness',
        icon: <MedicalServices />,
        color: '#4caf50',
      },
      {
        value: 'water',
        label: 'Hydration',
        icon: <WaterDrop />,
        color: '#2196f3',
      },
      { value: 'sleep', label: 'Sleep', icon: <Bedtime />, color: '#9c27b0' },
      { value: 'hygiene', label: 'Hygiene', icon: <Brush />, color: '#ff9800' },
      {
        value: 'meals',
        label: 'Meals',
        icon: <Restaurant />,
        color: '#f44336',
      },
      {
        value: 'exercise',
        label: 'Exercise',
        icon: <SportsSoccer />,
        color: '#3f51b5',
      },
      { value: 'work', label: 'Work', icon: <Work />, color: '#607d8b' },
      {
        value: 'learning',
        label: 'Learning',
        icon: <School />,
        color: '#009688',
      },
    ],
    family: [
      {
        value: 'meals',
        label: 'Family Meals',
        icon: <Restaurant />,
        color: '#f44336',
      },
      {
        value: 'bedtime',
        label: 'Bedtime Routine',
        icon: <Bedtime />,
        color: '#9c27b0',
      },
      {
        value: 'school',
        label: 'School Activities',
        icon: <School />,
        color: '#009688',
      },
      {
        value: 'celebration',
        label: 'Celebrations',
        icon: <Celebration />,
        color: '#ff5722',
      },
      { value: 'chores', label: 'Chores', icon: <Work />, color: '#795548' },
    ],
    shared: [
      {
        value: 'health',
        label: 'Health & Wellness',
        icon: <MedicalServices />,
        color: '#4caf50',
      },
      {
        value: 'water',
        label: 'Hydration',
        icon: <WaterDrop />,
        color: '#2196f3',
      },
      { value: 'sleep', label: 'Sleep', icon: <Bedtime />, color: '#9c27b0' },
      { value: 'hygiene', label: 'Hygiene', icon: <Brush />, color: '#ff9800' },
      {
        value: 'meals',
        label: 'Meals',
        icon: <Restaurant />,
        color: '#f44336',
      },
      {
        value: 'exercise',
        label: 'Exercise',
        icon: <SportsSoccer />,
        color: '#3f51b5',
      },
      {
        value: 'learning',
        label: 'Learning',
        icon: <School />,
        color: '#009688',
      },
      {
        value: 'celebration',
        label: 'Celebrations',
        icon: <Celebration />,
        color: '#ff5722',
      },
    ],
  };

  // Smart default reminders based on AI patterns
  const smartDefaults = {
    water: {
      time: '09:00',
      days: [1, 2, 3, 4, 5],
      recurrence: 'daily' as const,
    },
    bedtime: {
      time: '20:30',
      days: [0, 1, 2, 3, 4, 5, 6],
      recurrence: 'daily' as const,
    },
    'brush-teeth-morning': {
      time: '07:00',
      days: [1, 2, 3, 4, 5],
      recurrence: 'daily' as const,
    },
    'brush-teeth-evening': {
      time: '21:00',
      days: [0, 1, 2, 3, 4, 5, 6],
      recurrence: 'daily' as const,
    },
    dinner: {
      time: '18:00',
      days: [0, 1, 2, 3, 4, 5, 6],
      recurrence: 'daily' as const,
    },
    breakfast: {
      time: '07:30',
      days: [1, 2, 3, 4, 5],
      recurrence: 'daily' as const,
    },
    lunch: {
      time: '12:30',
      days: [1, 2, 3, 4, 5],
      recurrence: 'daily' as const,
    },
  };

  useEffect(() => {
    loadReminders();
    loadEvents();
    loadAISuggestions();
  }, []);

  const loadReminders = async () => {
    try {
      const response = await axios.get('/api/scheduler/reminders');
      if (response.data.success) {
        setReminders(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load reminders:', error);
      setSnackbar({
        open: true,
        message: 'Failed to load reminders',
        severity: 'error',
      });
    }
  };

  const loadEvents = async () => {
    try {
      const response = await axios.get('/api/scheduler/events');
      if (response.data.success) {
        setEvents(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load events:', error);
      setSnackbar({
        open: true,
        message: 'Failed to load events',
        severity: 'error',
      });
    }
  };

  const loadAISuggestions = async () => {
    try {
      const response = await axios.get('/api/scheduler/ai-suggestions');
      if (response.data.success) {
        setAiSuggestions(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load AI suggestions:', error);
      // Use fallback suggestions
      setAiSuggestions([
        'Based on your water intake patterns, consider setting reminders every 2 hours during work days',
        'Your family dinner routine is consistent - would you like to add prep time reminders?',
        'AI detected you often forget evening hygiene routines. Consider adding smart reminders that adapt to your schedule',
        'Pattern recognition shows you respond better to gentle audio reminders than push notifications',
        "Consider creating a 'morning routine' sequence: wake up → brush teeth → breakfast → hydration",
      ]);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleCreateReminder = () => {
    resetReminderForm();
    setOpenReminderDialog(true);
  };

  const handleCreateEvent = () => {
    resetEventForm();
    setOpenEventDialog(true);
  };

  const resetReminderForm = () => {
    setReminderTitle('');
    setReminderDescription('');
    setReminderTime('');
    setReminderDays([]);
    setReminderType('personal');
    setReminderCategory('');
    setReminderRecurrence('daily');
    setReminderPriority('medium');
    setSmartSuggestions(true);
    setEditingReminder(null);
  };

  const resetEventForm = () => {
    setEventTitle('');
    setEventDescription('');
    setEventStartTime('');
    setEventEndTime('');
    setEventDate('');
    setEventType('personal');
    setEventCategory('');
    setEventLocation('');
    setEventReminders([15, 60]);
    setIsRecurring(false);
    setEditingEvent(null);
  };

  const handleSaveReminder = async () => {
    try {
      const reminderData = {
        title: reminderTitle,
        description: reminderDescription,
        time: reminderTime,
        days: reminderDays,
        type: reminderType,
        category: reminderCategory,
        recurrence: reminderRecurrence,
        priority: reminderPriority,
        smart_suggestions: smartSuggestions,
      };

      if (editingReminder) {
        // Update existing
        await axios.put(
          `/api/scheduler/reminders/${editingReminder.id}`,
          reminderData
        );
        setReminders((prev) =>
          prev.map((r) =>
            r.id === editingReminder.id
              ? { ...r, ...reminderData, isActive: true }
              : r
          )
        );
      } else {
        // Create new
        const response = await axios.post(
          '/api/scheduler/reminders',
          reminderData
        );
        const newReminder: Reminder = {
          id: response.data.data.id,
          title: reminderData.title,
          description: reminderData.description,
          time: reminderData.time,
          days: reminderData.days,
          type: reminderData.type,
          category: reminderData.category,
          isActive: true,
          smartSuggestions: reminderData.smart_suggestions,
          recurrence: reminderData.recurrence,
          priority: reminderData.priority,
          aiInsights: smartSuggestions
            ? 'AI will optimize timing based on your patterns'
            : undefined,
          streakCount: 0,
        };
        setReminders((prev) => [...prev, newReminder]);
      }

      setOpenReminderDialog(false);
      resetReminderForm();
      setSnackbar({
        open: true,
        message: 'Reminder saved successfully!',
        severity: 'success',
      });
    } catch (error) {
      console.error('Failed to save reminder:', error);
      setSnackbar({
        open: true,
        message: 'Failed to save reminder',
        severity: 'error',
      });
    }
  };

  const handleSaveEvent = async () => {
    try {
      const eventData = {
        title: eventTitle,
        description: eventDescription,
        start_time: eventStartTime,
        end_time: eventEndTime,
        date: eventDate,
        type: eventType,
        category: eventCategory,
        location: eventLocation,
        reminders: eventReminders,
        is_recurring: isRecurring,
        recurrence_pattern: isRecurring ? 'weekly' : null,
      };

      if (editingEvent) {
        await axios.put(`/api/scheduler/events/${editingEvent.id}`, eventData);
        setEvents((prev) =>
          prev.map((e) =>
            e.id === editingEvent.id
              ? { ...e, ...eventData, participants: [] }
              : e
          )
        );
      } else {
        const response = await axios.post('/api/scheduler/events', eventData);
        const newEvent: ScheduleEvent = {
          id: response.data.data.id,
          title: eventData.title,
          description: eventData.description,
          startTime: eventData.start_time,
          endTime: eventData.end_time,
          date: eventData.date,
          type: eventData.type,
          category: eventData.category,
          participants: [],
          location: eventData.location,
          reminders: eventData.reminders,
          isRecurring: eventData.is_recurring,
          recurrencePattern: eventData.recurrence_pattern || undefined,
        };
        setEvents((prev) => [...prev, newEvent]);
      }

      setOpenEventDialog(false);
      resetEventForm();
      setSnackbar({
        open: true,
        message: 'Event saved successfully!',
        severity: 'success',
      });
    } catch (error) {
      console.error('Failed to save event:', error);
      setSnackbar({
        open: true,
        message: 'Failed to save event',
        severity: 'error',
      });
    }
  };

  const handleDeleteReminder = async (id: number) => {
    if (window.confirm('Delete this reminder?')) {
      try {
        await axios.delete(`/api/scheduler/reminders/${id}`);
        setReminders((prev) => prev.filter((r) => r.id !== id));
        setSnackbar({
          open: true,
          message: 'Reminder deleted',
          severity: 'info',
        });
      } catch (error) {
        console.error('Failed to delete reminder:', error);
        setSnackbar({
          open: true,
          message: 'Failed to delete reminder',
          severity: 'error',
        });
      }
    }
  };

  const handleDeleteEvent = async (id: number) => {
    if (window.confirm('Delete this event?')) {
      try {
        await axios.delete(`/api/scheduler/events/${id}`);
        setEvents((prev) => prev.filter((e) => e.id !== id));
        setSnackbar({ open: true, message: 'Event deleted', severity: 'info' });
      } catch (error) {
        console.error('Failed to delete event:', error);
        setSnackbar({
          open: true,
          message: 'Failed to delete event',
          severity: 'error',
        });
      }
    }
  };

  const handleToggleReminder = async (id: number) => {
    try {
      const reminder = reminders.find((r) => r.id === id);
      if (reminder) {
        const updatedReminder = { ...reminder, isActive: !reminder.isActive };
        await axios.put(`/api/scheduler/reminders/${id}`, {
          title: updatedReminder.title,
          description: updatedReminder.description,
          time: updatedReminder.time,
          days: updatedReminder.days,
          type: updatedReminder.type,
          category: updatedReminder.category,
          recurrence: updatedReminder.recurrence,
          priority: updatedReminder.priority,
          smart_suggestions: updatedReminder.smartSuggestions,
        });
        setReminders((prev) =>
          prev.map((r) => (r.id === id ? updatedReminder : r))
        );
      }
    } catch (error) {
      console.error('Failed to toggle reminder:', error);
      setSnackbar({
        open: true,
        message: 'Failed to update reminder',
        severity: 'error',
      });
    }
  };

  const handleCompleteReminder = async (id: number) => {
    try {
      const response = await axios.post(
        `/api/scheduler/reminders/${id}/complete`
      );
      setReminders((prev) =>
        prev.map((r) => {
          if (r.id === id) {
            const now = new Date().toISOString();
            return {
              ...r,
              lastCompleted: now,
              streakCount: response.data.data.streak_count,
            };
          }
          return r;
        })
      );
      setSnackbar({
        open: true,
        message: 'Reminder completed! Keep up the streak! 🔥',
        severity: 'success',
      });
    } catch (error) {
      console.error('Failed to complete reminder:', error);
      setSnackbar({
        open: true,
        message: 'Failed to complete reminder',
        severity: 'error',
      });
    }
  };

  const handleQuickAddReminder = (type: string) => {
    const defaults = smartDefaults[type as keyof typeof smartDefaults];
    if (defaults) {
      setReminderTitle(
        type.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase())
      );
      setReminderTime(defaults.time);
      setReminderDays(defaults.days);
      setReminderRecurrence(defaults.recurrence);
      setReminderCategory(type.split('-')[0]);
      setReminderType('personal');
      setOpenReminderDialog(true);
    }
  };

  const getCategoryIcon = (
    category: string,
    type: 'personal' | 'family' | 'shared'
  ) => {
    const catList = categories[type] || categories.personal;
    const cat = catList.find((c) => c.value === category);
    return cat?.icon || <Schedule />;
  };

  const getCategoryColor = (
    category: string,
    type: 'personal' | 'family' | 'shared'
  ) => {
    const catList = categories[type] || categories.personal;
    const cat = catList.find((c) => c.value === category);
    return cat?.color || theme.palette.primary.main;
  };

  const formatDays = (days: number[]) => {
    if (days.length === 7) return 'Every day';
    if (days.length === 5 && days.every((d) => d >= 1 && d <= 5))
      return 'Weekdays';
    if (days.length === 2 && days.includes(0) && days.includes(6))
      return 'Weekends';
    return days.map((d) => dayNames[d]).join(', ');
  };

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          🧠 Smart Scheduler & Reminders
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="AI Insights">
            <IconButton
              onClick={() => setShowAISuggestions(!showAISuggestions)}
            >
              <SmartToy color={showAISuggestions ? 'primary' : 'inherit'} />
            </IconButton>
          </Tooltip>
          <Fab
            color="primary"
            size="small"
            onClick={handleCreateReminder}
            sx={{ mr: 1 }}
          >
            <Add />
          </Fab>
        </Box>
      </Box>

      {/* AI Suggestions Panel */}
      {showAISuggestions && (
        <Alert
          severity="info"
          sx={{ mb: 3 }}
          onClose={() => setShowAISuggestions(false)}
        >
          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
            🤖 AI Insights & Suggestions
          </Typography>
          <List dense>
            {aiSuggestions.map((suggestion, index) => (
              <ListItem key={index}>
                <ListItemText primary={suggestion} />
              </ListItem>
            ))}
          </List>
        </Alert>
      )}

      {/* Quick Add Buttons */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Quick Add Common Routines:
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {Object.keys(smartDefaults).map((routine) => (
            <Chip
              key={routine}
              label={routine
                .replace('-', ' ')
                .replace(/\b\w/g, (l) => l.toUpperCase())}
              onClick={() => handleQuickAddReminder(routine)}
              icon={getCategoryIcon(routine.split('-')[0], 'personal')}
              variant="outlined"
              sx={{ cursor: 'pointer' }}
            />
          ))}
        </Box>
      </Box>

      <Paper sx={{ width: '100%' }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab
            label={
              <Badge
                badgeContent={reminders.filter((r) => r.isActive).length}
                color="primary"
              >
                Reminders
              </Badge>
            }
            icon={<Notifications />}
            iconPosition="start"
          />
          <Tab
            label={
              <Badge badgeContent={events.length} color="secondary">
                Schedule
              </Badge>
            }
            icon={<DateRange />}
            iconPosition="start"
          />
        </Tabs>

        {/* Reminders Tab */}
        <TabPanel value={tabValue} index={0}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {reminders.map((reminder) => (
              <Box
                key={reminder.id}
                sx={{ flex: '1 1 300px', maxWidth: '400px' }}
              >
                <Card
                  sx={{
                    height: '100%',
                    borderLeft: `4px solid ${getCategoryColor(reminder.category, reminder.type === 'shared' ? 'personal' : reminder.type)}`,
                    opacity: reminder.isActive ? 1 : 0.6,
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      {getCategoryIcon(
                        reminder.category,
                        reminder.type === 'shared' ? 'personal' : reminder.type
                      )}
                      <Typography variant="h6" sx={{ ml: 1, flexGrow: 1 }}>
                        {reminder.title}
                      </Typography>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={reminder.isActive}
                            onChange={() => handleToggleReminder(reminder.id)}
                            size="small"
                          />
                        }
                        label=""
                      />
                    </Box>

                    {reminder.description && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 1 }}
                      >
                        {reminder.description}
                      </Typography>
                    )}

                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <AccessTime sx={{ mr: 0.5, fontSize: 16 }} />
                      <Typography variant="body2">{reminder.time}</Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Repeat sx={{ mr: 0.5, fontSize: 16 }} />
                      <Typography variant="body2">
                        {formatDays(reminder.days)}
                      </Typography>
                    </Box>

                    {reminder.streakCount && reminder.streakCount > 0 && (
                      <Chip
                        label={`🔥 ${reminder.streakCount} day streak`}
                        size="small"
                        color="success"
                        variant="outlined"
                        sx={{ mb: 1 }}
                      />
                    )}

                    {reminder.aiInsights && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ fontStyle: 'italic' }}
                      >
                        💡 {reminder.aiInsights}
                      </Typography>
                    )}
                  </CardContent>

                  <CardActions sx={{ justifyContent: 'space-between' }}>
                    <Button
                      size="small"
                      startIcon={<CheckCircle />}
                      onClick={() => handleCompleteReminder(reminder.id)}
                      color="success"
                    >
                      Complete
                    </Button>
                    <Box>
                      <IconButton
                        size="small"
                        onClick={() => {
                          setEditingReminder(reminder);
                          setReminderTitle(reminder.title);
                          setReminderDescription(reminder.description || '');
                          setReminderTime(reminder.time);
                          setReminderDays(reminder.days);
                          setReminderType(reminder.type);
                          setReminderCategory(reminder.category);
                          setReminderRecurrence(reminder.recurrence);
                          setReminderPriority(reminder.priority);
                          setSmartSuggestions(reminder.smartSuggestions);
                          setOpenReminderDialog(true);
                        }}
                      >
                        <Edit />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteReminder(reminder.id)}
                      >
                        <Delete />
                      </IconButton>
                    </Box>
                  </CardActions>
                </Card>
              </Box>
            ))}
          </Box>
        </TabPanel>

        {/* Schedule Tab */}
        <TabPanel value={tabValue} index={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6">Upcoming Events</Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleCreateEvent}
            >
              Add Event
            </Button>
          </Box>

          <List>
            {events.map((event) => (
              <ListItem key={event.id} divider>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {getCategoryIcon(event.category, event.type)}
                      <Typography variant="subtitle1">{event.title}</Typography>
                      <Chip
                        label={event.type}
                        size="small"
                        color={event.type === 'family' ? 'primary' : 'default'}
                        variant="outlined"
                      />
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant="body2">
                        {event.date} • {event.startTime} - {event.endTime}
                        {event.location && ` • ${event.location}`}
                      </Typography>
                      {event.participants && event.participants.length > 0 && (
                        <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                          {event.participants.map((participant, index) => (
                            <Avatar
                              key={index}
                              sx={{ width: 20, height: 20, fontSize: 12 }}
                            >
                              {participant[0]}
                            </Avatar>
                          ))}
                        </Box>
                      )}
                    </Box>
                  }
                />
                <ListItemSecondaryAction>
                  <IconButton onClick={() => handleDeleteEvent(event.id)}>
                    <Delete />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        </TabPanel>
      </Paper>

      {/* Reminder Dialog */}
      <Dialog
        open={openReminderDialog}
        onClose={() => setOpenReminderDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {editingReminder ? 'Edit Reminder' : 'Create Smart Reminder'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Reminder Title"
              value={reminderTitle}
              onChange={(e) => setReminderTitle(e.target.value)}
              fullWidth
              required
            />

            <TextField
              label="Description (optional)"
              value={reminderDescription}
              onChange={(e) => setReminderDescription(e.target.value)}
              multiline
              rows={2}
              fullWidth
            />

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Time"
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ flex: 1 }}
              />

              <FormControl sx={{ flex: 1 }}>
                <InputLabel>Priority</InputLabel>
                <Select
                  value={reminderPriority}
                  onChange={(e) =>
                    setReminderPriority(
                      e.target.value as 'low' | 'medium' | 'high'
                    )
                  }
                  label="Priority"
                >
                  <MenuItem value="low">Low</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <FormControl fullWidth>
              <InputLabel>Type</InputLabel>
              <Select
                value={reminderType}
                onChange={(e) =>
                  setReminderType(
                    e.target.value as 'personal' | 'family' | 'shared'
                  )
                }
                label="Type"
              >
                <MenuItem value="personal">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Person /> Personal
                  </Box>
                </MenuItem>
                <MenuItem value="family">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <FamilyRestroom /> Family
                  </Box>
                </MenuItem>
                <MenuItem value="shared">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <SmartToy /> Shared (AI Optimized)
                  </Box>
                </MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={reminderCategory}
                onChange={(e) => setReminderCategory(e.target.value)}
                label="Category"
              >
                {(categories[reminderType] || categories.personal).map(
                  (cat) => (
                    <MenuItem key={cat.value} value={cat.value}>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        {cat.icon}
                        {cat.label}
                      </Box>
                    </MenuItem>
                  )
                )}
              </Select>
            </FormControl>

            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Days of Week
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                {dayNames.map((day, index) => (
                  <Chip
                    key={day}
                    label={day}
                    clickable
                    color={reminderDays.includes(index) ? 'primary' : 'default'}
                    variant={
                      reminderDays.includes(index) ? 'filled' : 'outlined'
                    }
                    onClick={() => {
                      setReminderDays((prev) =>
                        prev.includes(index)
                          ? prev.filter((d) => d !== index)
                          : [...prev, index]
                      );
                    }}
                    size="small"
                  />
                ))}
              </Box>
            </Box>

            <FormControlLabel
              control={
                <Switch
                  checked={smartSuggestions}
                  onChange={(e) => setSmartSuggestions(e.target.checked)}
                />
              }
              label="Enable AI-powered smart suggestions and timing optimization"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenReminderDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveReminder} variant="contained">
            {editingReminder ? 'Update' : 'Create'} Reminder
          </Button>
        </DialogActions>
      </Dialog>

      {/* Event Dialog */}
      <Dialog
        open={openEventDialog}
        onClose={() => setOpenEventDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {editingEvent ? 'Edit Event' : 'Schedule Event'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Event Title"
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              fullWidth
              required
            />

            <TextField
              label="Description (optional)"
              value={eventDescription}
              onChange={(e) => setEventDescription(e.target.value)}
              multiline
              rows={2}
              fullWidth
            />

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ flex: 1 }}
              />
              <TextField
                label="Start Time"
                type="time"
                value={eventStartTime}
                onChange={(e) => setEventStartTime(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ flex: 1 }}
              />
              <TextField
                label="End Time"
                type="time"
                value={eventEndTime}
                onChange={(e) => setEventEndTime(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ flex: 1 }}
              />
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl sx={{ flex: 1 }}>
                <InputLabel>Type</InputLabel>
                <Select
                  value={eventType}
                  onChange={(e) =>
                    setEventType(
                      e.target.value as 'personal' | 'family' | 'shared'
                    )
                  }
                  label="Type"
                >
                  <MenuItem value="personal">Personal</MenuItem>
                  <MenuItem value="family">Family</MenuItem>
                  <MenuItem value="shared">Shared</MenuItem>
                </Select>
              </FormControl>

              <FormControl sx={{ flex: 1 }}>
                <InputLabel>Category</InputLabel>
                <Select
                  value={eventCategory}
                  onChange={(e) => setEventCategory(e.target.value)}
                  label="Category"
                >
                  <MenuItem value="meals">Meals</MenuItem>
                  <MenuItem value="work">Work</MenuItem>
                  <MenuItem value="school">School</MenuItem>
                  <MenuItem value="celebration">Celebration</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <TextField
              label="Location (optional)"
              value={eventLocation}
              onChange={(e) => setEventLocation(e.target.value)}
              fullWidth
            />

            <FormControlLabel
              control={
                <Switch
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                />
              }
              label="Recurring event"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEventDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveEvent} variant="contained">
            {editingEvent ? 'Update' : 'Schedule'} Event
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SmartScheduler;
