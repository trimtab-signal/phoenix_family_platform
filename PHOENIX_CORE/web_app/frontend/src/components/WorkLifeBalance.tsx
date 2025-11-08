//================================================================================
// ⚖️ WORK-LIFE BALANCE: The Boundary Guardian ⚖️
//================================================================================
// Classic Willy Commandment: "Work feeds the body, life feeds the soul—balance both."
//================================================================================
//        _   _   _   _   _   _   _   _   _   _   _   _   _   _   _   _   _   _
//       / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \
//      ( W | O | R | K | - | L | I | F | E |   | B | A | L | A | N | C | E )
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
  Slider,
  Alert,
  Checkbox,
  FormControlLabel,
} from '@mui/material';
import { Work, Add, Schedule, TrendingUp, Warning } from '@mui/icons-material';

interface StressEntry {
  id: number;
  username: string;
  level: number;
  cause: string;
  notes: string;
  created_at: string;
}

interface WorkReminder {
  id: number;
  username: string;
  title: string;
  time: string;
  days: number[];
  type: string;
  created_at: string;
}

interface JobSatisfaction {
  id: number;
  username: string;
  satisfaction: number;
  workload: number;
  work_life_balance: number;
  notes: string;
  created_at: string;
}

const WorkLifeBalance: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [stressEntries, setStressEntries] = useState<StressEntry[]>([]);
  const [reminders, setReminders] = useState<WorkReminder[]>([]);
  const [satisfactionCheckins, setSatisfactionCheckins] = useState<
    JobSatisfaction[]
  >([]);

  // Dialog states
  const [stressDialog, setStressDialog] = useState(false);
  const [reminderDialog, setReminderDialog] = useState(false);
  const [satisfactionDialog, setSatisfactionDialog] = useState(false);

  // Form states
  const [stressForm, setStressForm] = useState({
    level: 5,
    cause: '',
    notes: '',
  });
  const [reminderForm, setReminderForm] = useState({
    title: '',
    time: '',
    days: [] as number[],
    type: 'boundary',
  });
  const [satisfactionForm, setSatisfactionForm] = useState({
    satisfaction: 5,
    workload: 5,
    work_life_balance: 5,
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [stressRes, remindersRes, satisfactionRes] = await Promise.all([
        fetch('/api/worklife/stress'),
        fetch('/api/worklife/reminders'),
        fetch('/api/worklife/satisfaction'),
      ]);

      const stressData = await stressRes.json();
      const remindersData = await remindersRes.json();
      const satisfactionData = await satisfactionRes.json();

      setStressEntries(stressData.data || []);
      setReminders(remindersData.data || []);
      setSatisfactionCheckins(satisfactionData.data || []);
    } catch (err) {
      setError('Failed to load work-life balance data');
    }
  };

  const handleCreateStressEntry = async () => {
    if (!stressForm.cause.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/worklife/stress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'demo_user', // TODO: Get from auth
          ...stressForm,
        }),
      });

      if (response.ok) {
        setStressDialog(false);
        setStressForm({ level: 5, cause: '', notes: '' });
        fetchData();
      }
    } catch (err) {
      setError('Failed to create stress entry');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateReminder = async () => {
    if (!reminderForm.title.trim() || !reminderForm.time) return;

    setLoading(true);
    try {
      const response = await fetch('/api/worklife/reminder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'demo_user', // TODO: Get from auth
          ...reminderForm,
        }),
      });

      if (response.ok) {
        setReminderDialog(false);
        setReminderForm({ title: '', time: '', days: [], type: 'boundary' });
        fetchData();
      }
    } catch (err) {
      setError('Failed to create reminder');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSatisfactionCheckin = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/worklife/satisfaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'demo_user', // TODO: Get from auth
          ...satisfactionForm,
        }),
      });

      if (response.ok) {
        setSatisfactionDialog(false);
        setSatisfactionForm({
          satisfaction: 5,
          workload: 5,
          work_life_balance: 5,
          notes: '',
        });
        fetchData();
      }
    } catch (err) {
      setError('Failed to create satisfaction check-in');
    } finally {
      setLoading(false);
    }
  };

  const getStressColor = (level: number) => {
    if (level <= 3) return 'success';
    if (level <= 7) return 'warning';
    return 'error';
  };

  const getStressLabel = (level: number) => {
    if (level <= 3) return 'Low';
    if (level <= 7) return 'Moderate';
    return 'High';
  };

  const dayOptions = [
    { value: 0, label: 'Sun' },
    { value: 1, label: 'Mon' },
    { value: 2, label: 'Tue' },
    { value: 3, label: 'Wed' },
    { value: 4, label: 'Thu' },
    { value: 5, label: 'Fri' },
    { value: 6, label: 'Sat' },
  ];

  const reminderTypes = [
    { value: 'boundary', label: 'Work Boundary' },
    { value: 'break', label: 'Take a Break' },
    { value: 'checkin', label: 'Wellness Check-in' },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography
        variant="h4"
        gutterBottom
        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
      >
        <Work color="primary" /> Work-Life Balance
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Monitor stress levels, set work boundaries, and track job satisfaction
        for better balance.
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
          <Tab icon={<Warning />} label="Stress Tracking" />
          <Tab icon={<Schedule />} label="Work Reminders" />
          <Tab icon={<TrendingUp />} label="Job Satisfaction" />
        </Tabs>
      </Paper>

      {/* Stress Tracking Tab */}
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
            <Typography variant="h6">Stress Level Tracking</Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setStressDialog(true)}
            >
              Log Stress
            </Button>
          </Box>

          <Grid container spacing={2}>
            {stressEntries.map((entry) => (
              <Grid item xs={12} md={6} key={entry.id}>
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
                      <Chip
                        label={`${getStressLabel(entry.level)} (${entry.level}/10)`}
                        color={getStressColor(entry.level)}
                        size="small"
                      />
                      <Typography variant="caption" color="text.secondary">
                        {new Date(entry.created_at).toLocaleDateString()}
                      </Typography>
                    </Box>
                    <Typography
                      variant="body1"
                      sx={{ fontWeight: 'bold', mb: 1 }}
                    >
                      {entry.cause}
                    </Typography>
                    {entry.notes && (
                      <Typography variant="body2">{entry.notes}</Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Work Reminders Tab */}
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
            <Typography variant="h6">Work Boundary Reminders</Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setReminderDialog(true)}
            >
              Add Reminder
            </Button>
          </Box>

          <Grid container spacing={2}>
            {reminders.map((reminder) => (
              <Grid item xs={12} md={6} key={reminder.id}>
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
                      <Chip
                        label={reminder.type}
                        color="primary"
                        size="small"
                      />
                      <Typography variant="caption" color="text.secondary">
                        {reminder.time}
                      </Typography>
                    </Box>
                    <Typography
                      variant="body1"
                      sx={{ fontWeight: 'bold', mb: 1 }}
                    >
                      {reminder.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Days:{' '}
                      {reminder.days
                        .map((d) => dayOptions[d]?.label)
                        .join(', ')}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Job Satisfaction Tab */}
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
            <Typography variant="h6">Job Satisfaction Check-ins</Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setSatisfactionDialog(true)}
            >
              Check-in
            </Button>
          </Box>

          <Grid container spacing={2}>
            {satisfactionCheckins.map((checkin) => (
              <Grid item xs={12} key={checkin.id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                      <Chip
                        label={`Satisfaction: ${checkin.satisfaction}/10`}
                        color="primary"
                      />
                      <Chip
                        label={`Workload: ${checkin.workload}/10`}
                        color="secondary"
                      />
                      <Chip
                        label={`Balance: ${checkin.work_life_balance}/10`}
                        color="success"
                      />
                    </Box>
                    {checkin.notes && (
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        {checkin.notes}
                      </Typography>
                    )}
                    <Typography variant="caption" color="text.secondary">
                      {new Date(checkin.created_at).toLocaleDateString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Stress Entry Dialog */}
      <Dialog
        open={stressDialog}
        onClose={() => setStressDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Log Stress Level</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>Stress Level (1-10)</Typography>
          <Slider
            value={stressForm.level}
            onChange={(_, value) =>
              setStressForm({ ...stressForm, level: value as number })
            }
            min={1}
            max={10}
            marks
            valueLabelDisplay="auto"
            sx={{ mb: 3 }}
          />
          <TextField
            fullWidth
            label="What's causing the stress?"
            value={stressForm.cause}
            onChange={(e) =>
              setStressForm({ ...stressForm, cause: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Additional notes (optional)"
            value={stressForm.notes}
            onChange={(e) =>
              setStressForm({ ...stressForm, notes: e.target.value })
            }
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStressDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCreateStressEntry}
            variant="contained"
            disabled={loading || !stressForm.cause.trim()}
          >
            {loading ? 'Saving...' : 'Log Stress'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reminder Dialog */}
      <Dialog
        open={reminderDialog}
        onClose={() => setReminderDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add Work Reminder</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Reminder Title"
            value={reminderForm.title}
            onChange={(e) =>
              setReminderForm({ ...reminderForm, title: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            type="time"
            label="Time"
            value={reminderForm.time}
            onChange={(e) =>
              setReminderForm({ ...reminderForm, time: e.target.value })
            }
            InputLabelProps={{ shrink: true }}
            sx={{ mb: 2 }}
          />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Type</InputLabel>
            <Select
              value={reminderForm.type}
              onChange={(e) =>
                setReminderForm({ ...reminderForm, type: e.target.value })
              }
            >
              {reminderTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Typography gutterBottom>Repeat on days:</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {dayOptions.map((day) => (
              <FormControlLabel
                key={day.value}
                control={
                  <Checkbox
                    checked={reminderForm.days.includes(day.value)}
                    onChange={(e) => {
                      const newDays = e.target.checked
                        ? [...reminderForm.days, day.value]
                        : reminderForm.days.filter((d) => d !== day.value);
                      setReminderForm({ ...reminderForm, days: newDays });
                    }}
                  />
                }
                label={day.label}
              />
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReminderDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCreateReminder}
            variant="contained"
            disabled={
              loading || !reminderForm.title.trim() || !reminderForm.time
            }
          >
            {loading ? 'Saving...' : 'Add Reminder'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Satisfaction Dialog */}
      <Dialog
        open={satisfactionDialog}
        onClose={() => setSatisfactionDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Job Satisfaction Check-in</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>Overall Job Satisfaction (1-10)</Typography>
          <Slider
            value={satisfactionForm.satisfaction}
            onChange={(_, value) =>
              setSatisfactionForm({
                ...satisfactionForm,
                satisfaction: value as number,
              })
            }
            min={1}
            max={10}
            marks
            valueLabelDisplay="auto"
            sx={{ mb: 3 }}
          />
          <Typography gutterBottom>Workload Level (1-10)</Typography>
          <Slider
            value={satisfactionForm.workload}
            onChange={(_, value) =>
              setSatisfactionForm({
                ...satisfactionForm,
                workload: value as number,
              })
            }
            min={1}
            max={10}
            marks
            valueLabelDisplay="auto"
            sx={{ mb: 3 }}
          />
          <Typography gutterBottom>Work-Life Balance (1-10)</Typography>
          <Slider
            value={satisfactionForm.work_life_balance}
            onChange={(_, value) =>
              setSatisfactionForm({
                ...satisfactionForm,
                work_life_balance: value as number,
              })
            }
            min={1}
            max={10}
            marks
            valueLabelDisplay="auto"
            sx={{ mb: 3 }}
          />
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Notes (optional)"
            value={satisfactionForm.notes}
            onChange={(e) =>
              setSatisfactionForm({
                ...satisfactionForm,
                notes: e.target.value,
              })
            }
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSatisfactionDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCreateSatisfactionCheckin}
            variant="contained"
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save Check-in'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default WorkLifeBalance;
