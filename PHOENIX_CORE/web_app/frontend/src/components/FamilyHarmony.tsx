//================================================================================
// 👨‍👩‍👧‍👦 FAMILY HARMONY: The Unity Nexus 👨‍👩‍👧‍👦
//================================================================================
// Classic Willy Commandment: "Family harmony is built one shared moment at a time."
//================================================================================
//        _   _   _   _   _   _   _   _   _   _   _   _   _   _   _   _   _   _
//       / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \
//      ( F | A | M | I | L | Y |   | H | A | R | M | O | N | Y )
//       \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
  Chip,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  LinearProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  FamilyRestroom,
  Add,
  CalendarToday,
  Group,
  EmojiEvents,
  CheckCircle,
} from '@mui/icons-material';

interface CalendarEvent {
  id: number;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  type: string;
  participants: string;
  created_at: string;
}

interface FamilyMeeting {
  id: number;
  title: string;
  agenda: string;
  notes: string;
  follow_up: string;
  created_at: string;
}

interface SharedGoal {
  id: number;
  title: string;
  description: string;
  target_date: string;
  progress: number;
  assigned_to: string;
  created_at: string;
}

const FamilyHarmony: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [meetings, setMeetings] = useState<FamilyMeeting[]>([]);
  const [goals, setGoals] = useState<SharedGoal[]>([]);

  // Dialog states
  const [calendarDialog, setCalendarDialog] = useState(false);
  const [meetingDialog, setMeetingDialog] = useState(false);
  const [goalDialog, setGoalDialog] = useState(false);

  // Form states
  const [calendarForm, setCalendarForm] = useState({
    title: '',
    description: '',
    start_time: '',
    end_time: '',
    type: 'event',
    participants: '',
  });
  const [meetingForm, setMeetingForm] = useState({
    title: '',
    agenda: '',
    notes: '',
    follow_up: '',
  });
  const [goalForm, setGoalForm] = useState({
    title: '',
    description: '',
    target_date: '',
    progress: 0,
    assigned_to: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [calendarRes, meetingsRes, goalsRes] = await Promise.all([
        fetch('/api/family/calendar'),
        fetch('/api/family/meetings'),
        fetch('/api/family/goals'),
      ]);

      const calendarData = await calendarRes.json();
      const meetingsData = await meetingsRes.json();
      const goalsData = await goalsRes.json();

      setCalendarEvents(calendarData.data || []);
      setMeetings(meetingsData.data || []);
      setGoals(goalsData.data || []);
    } catch (err) {
      setError('Failed to load family harmony data');
    }
  };

  const handleCreateCalendarEvent = async () => {
    if (
      !calendarForm.title.trim() ||
      !calendarForm.start_time ||
      !calendarForm.end_time
    )
      return;

    setLoading(true);
    try {
      const response = await fetch('/api/family/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...calendarForm,
          participants: calendarForm.participants
            .split(',')
            .map((p) => p.trim()),
        }),
      });

      if (response.ok) {
        setCalendarDialog(false);
        setCalendarForm({
          title: '',
          description: '',
          start_time: '',
          end_time: '',
          type: 'event',
          participants: '',
        });
        fetchData();
      }
    } catch (err) {
      setError('Failed to create calendar event');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMeeting = async () => {
    if (!meetingForm.title.trim() || !meetingForm.agenda.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/family/meeting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(meetingForm),
      });

      if (response.ok) {
        setMeetingDialog(false);
        setMeetingForm({ title: '', agenda: '', notes: '', follow_up: '' });
        fetchData();
      }
    } catch (err) {
      setError('Failed to create family meeting');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGoal = async () => {
    if (!goalForm.title.trim() || !goalForm.target_date) return;

    setLoading(true);
    try {
      const response = await fetch('/api/family/goal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(goalForm),
      });

      if (response.ok) {
        setGoalDialog(false);
        setGoalForm({
          title: '',
          description: '',
          target_date: '',
          progress: 0,
          assigned_to: '',
        });
        fetchData();
      }
    } catch (err) {
      setError('Failed to create shared goal');
    } finally {
      setLoading(false);
    }
  };

  const eventTypes = [
    { value: 'meeting', label: 'Family Meeting' },
    { value: 'event', label: 'Event' },
    { value: 'reminder', label: 'Reminder' },
  ];

  const formatDateTime = (dateTimeStr: string) => {
    return new Date(dateTimeStr).toLocaleString();
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography
        variant="h4"
        gutterBottom
        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
      >
        <FamilyRestroom color="primary" /> Family Harmony
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Coordinate family activities, meetings, and shared goals for stronger
        bonds.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(_, newValue) => setActiveTab(newValue)}
        >
          <Tab icon={<CalendarToday />} label="Shared Calendar" />
          <Tab icon={<Group />} label="Family Meetings" />
          <Tab icon={<EmojiEvents />} label="Shared Goals" />
        </Tabs>
      </Paper>

      {/* Shared Calendar Tab */}
      {activeTab === 0 && (
        <Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 2,
            }}
          >
            <Typography variant="h6">Family Calendar</Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setCalendarDialog(true)}
            >
              Add Event
            </Button>
          </Box>

          <Grid container spacing={2}>
            {calendarEvents.map((event) => (
              <Grid item xs={12} md={6} key={event.id}>
                <Card>
                  <CardContent>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        mb: 1,
                      }}
                    >
                      <Chip label={event.type} color="primary" size="small" />
                      <Typography variant="caption" color="text.secondary">
                        {formatDateTime(event.start_time)}
                      </Typography>
                    </Box>
                    <Typography variant="h6" sx={{ mb: 1 }}>
                      {event.title}
                    </Typography>
                    {event.description && (
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        {event.description}
                      </Typography>
                    )}
                    <Typography variant="body2" color="text.secondary">
                      Participants: {event.participants}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Family Meetings Tab */}
      {activeTab === 1 && (
        <Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 2,
            }}
          >
            <Typography variant="h6">Family Meetings</Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setMeetingDialog(true)}
            >
              Schedule Meeting
            </Button>
          </Box>

          <Grid container spacing={2}>
            {meetings.map((meeting) => (
              <Grid item xs={12} key={meeting.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 1 }}>
                      {meeting.title}
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{ fontWeight: 'bold', mb: 1 }}
                    >
                      Agenda: {meeting.agenda}
                    </Typography>
                    {meeting.notes && (
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        Notes: {meeting.notes}
                      </Typography>
                    )}
                    {meeting.follow_up && (
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        Follow-up: {meeting.follow_up}
                      </Typography>
                    )}
                    <Typography variant="caption" color="text.secondary">
                      {new Date(meeting.created_at).toLocaleDateString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Shared Goals Tab */}
      {activeTab === 2 && (
        <Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 2,
            }}
          >
            <Typography variant="h6">Shared Family Goals</Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setGoalDialog(true)}
            >
              Add Goal
            </Button>
          </Box>

          <Grid container spacing={2}>
            {goals.map((goal) => (
              <Grid item xs={12} md={6} key={goal.id}>
                <Card>
                  <CardContent>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        mb: 1,
                      }}
                    >
                      <Typography variant="h6">{goal.title}</Typography>
                      <Chip
                        label={`${goal.progress}%`}
                        color={goal.progress === 100 ? 'success' : 'primary'}
                        size="small"
                      />
                    </Box>
                    {goal.description && (
                      <Typography variant="body2" sx={{ mb: 2 }}>
                        {goal.description}
                      </Typography>
                    )}
                    <Box sx={{ mb: 2 }}>
                      <LinearProgress
                        variant="determinate"
                        value={goal.progress}
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        Assigned to: {goal.assigned_to}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Target:{' '}
                        {new Date(goal.target_date).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Calendar Event Dialog */}
      <Dialog
        open={calendarDialog}
        onClose={() => setCalendarDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add Calendar Event</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Event Title"
            value={calendarForm.title}
            onChange={(e) =>
              setCalendarForm({ ...calendarForm, title: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            multiline
            rows={2}
            label="Description (optional)"
            value={calendarForm.description}
            onChange={(e) =>
              setCalendarForm({ ...calendarForm, description: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="datetime-local"
                label="Start Time"
                value={calendarForm.start_time}
                onChange={(e) =>
                  setCalendarForm({
                    ...calendarForm,
                    start_time: e.target.value,
                  })
                }
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="datetime-local"
                label="End Time"
                value={calendarForm.end_time}
                onChange={(e) =>
                  setCalendarForm({ ...calendarForm, end_time: e.target.value })
                }
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Event Type</InputLabel>
            <Select
              value={calendarForm.type}
              onChange={(e) =>
                setCalendarForm({ ...calendarForm, type: e.target.value })
              }
            >
              {eventTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            fullWidth
            label="Participants (comma-separated)"
            value={calendarForm.participants}
            onChange={(e) =>
              setCalendarForm({ ...calendarForm, participants: e.target.value })
            }
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCalendarDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCreateCalendarEvent}
            variant="contained"
            disabled={
              loading ||
              !calendarForm.title.trim() ||
              !calendarForm.start_time ||
              !calendarForm.end_time
            }
          >
            {loading ? 'Saving...' : 'Add Event'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Meeting Dialog */}
      <Dialog
        open={meetingDialog}
        onClose={() => setMeetingDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Schedule Family Meeting</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Meeting Title"
            value={meetingForm.title}
            onChange={(e) =>
              setMeetingForm({ ...meetingForm, title: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Agenda"
            value={meetingForm.agenda}
            onChange={(e) =>
              setMeetingForm({ ...meetingForm, agenda: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            multiline
            rows={2}
            label="Notes (optional)"
            value={meetingForm.notes}
            onChange={(e) =>
              setMeetingForm({ ...meetingForm, notes: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            multiline
            rows={2}
            label="Follow-up Actions (optional)"
            value={meetingForm.follow_up}
            onChange={(e) =>
              setMeetingForm({ ...meetingForm, follow_up: e.target.value })
            }
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMeetingDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCreateMeeting}
            variant="contained"
            disabled={
              loading || !meetingForm.title.trim() || !meetingForm.agenda.trim()
            }
          >
            {loading ? 'Saving...' : 'Schedule Meeting'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Goal Dialog */}
      <Dialog
        open={goalDialog}
        onClose={() => setGoalDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add Shared Goal</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Goal Title"
            value={goalForm.title}
            onChange={(e) =>
              setGoalForm({ ...goalForm, title: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            multiline
            rows={2}
            label="Description (optional)"
            value={goalForm.description}
            onChange={(e) =>
              setGoalForm({ ...goalForm, description: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            type="date"
            label="Target Date"
            value={goalForm.target_date}
            onChange={(e) =>
              setGoalForm({ ...goalForm, target_date: e.target.value })
            }
            InputLabelProps={{ shrink: true }}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Assigned To"
            value={goalForm.assigned_to}
            onChange={(e) =>
              setGoalForm({ ...goalForm, assigned_to: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <Typography gutterBottom>Initial Progress (%)</Typography>
          <LinearProgress
            variant="determinate"
            value={goalForm.progress}
            sx={{ height: 8, borderRadius: 4, mb: 1 }}
          />
          <TextField
            fullWidth
            type="number"
            value={goalForm.progress}
            onChange={(e) =>
              setGoalForm({
                ...goalForm,
                progress: Math.min(
                  100,
                  Math.max(0, parseInt(e.target.value) || 0)
                ),
              })
            }
            inputProps={{ min: 0, max: 100 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGoalDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCreateGoal}
            variant="contained"
            disabled={
              loading || !goalForm.title.trim() || !goalForm.target_date
            }
          >
            {loading ? 'Saving...' : 'Add Goal'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default FamilyHarmony;
