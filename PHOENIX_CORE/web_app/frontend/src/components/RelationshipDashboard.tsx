//================================================================================
// 🏠 RELATIONSHIP DASHBOARD: The Heart of Harmony 🏠
//================================================================================
// Classic Willy Commandment: "Every relationship deserves daily care, gratitude, and resolution."
//================================================================================
//        _   _   _   _   _   _   _   _   _   _   _   _   _   _   _   _   _   _
//       / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \
//      ( R | E | L | A | T | I | O | N | S | H | I | P |   | D | A | S | H | B | O | A | R | D )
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
  IconButton,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
} from '@mui/material';
import { Favorite, Add, Close, Mood, Book, Healing } from '@mui/icons-material';

interface DailyCheckIn {
  id: number;
  username: string;
  mood: string;
  notes: string;
  created_at: string;
}

interface GratitudeEntry {
  id: number;
  username: string;
  entry: string;
  is_shared: boolean;
  created_at: string;
}

interface ConflictResolution {
  id: number;
  username: string;
  issue: string;
  resolution: string;
  notes: string;
  created_at: string;
}

const RelationshipDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [checkins, setCheckins] = useState<DailyCheckIn[]>([]);
  const [gratitude, setGratitude] = useState<GratitudeEntry[]>([]);
  const [conflicts, setConflicts] = useState<ConflictResolution[]>([]);

  // Dialog states
  const [checkinDialog, setCheckinDialog] = useState(false);
  const [gratitudeDialog, setGratitudeDialog] = useState(false);
  const [conflictDialog, setConflictDialog] = useState(false);

  // Form states
  const [checkinForm, setCheckinForm] = useState({ mood: '', notes: '' });
  const [gratitudeForm, setGratitudeForm] = useState({
    entry: '',
    is_shared: false,
  });
  const [conflictForm, setConflictForm] = useState({
    issue: '',
    resolution: '',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [checkinsRes, gratitudeRes, conflictsRes] = await Promise.all([
        fetch('/api/relationship/checkins'),
        fetch('/api/relationship/gratitude'),
        fetch('/api/relationship/conflicts'),
      ]);

      const checkinsData = await checkinsRes.json();
      const gratitudeData = await gratitudeRes.json();
      const conflictsData = await conflictsRes.json();

      setCheckins(checkinsData.data || []);
      setGratitude(gratitudeData.data || []);
      setConflicts(conflictsData.data || []);
    } catch (err) {
      setError('Failed to load relationship data');
    }
  };

  const handleCreateCheckin = async () => {
    if (!checkinForm.mood.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/relationship/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'demo_user', // TODO: Get from auth
          ...checkinForm,
        }),
      });

      if (response.ok) {
        setCheckinDialog(false);
        setCheckinForm({ mood: '', notes: '' });
        fetchData();
      }
    } catch (err) {
      setError('Failed to create check-in');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGratitude = async () => {
    if (!gratitudeForm.entry.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/relationship/gratitude', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'demo_user', // TODO: Get from auth
          ...gratitudeForm,
        }),
      });

      if (response.ok) {
        setGratitudeDialog(false);
        setGratitudeForm({ entry: '', is_shared: false });
        fetchData();
      }
    } catch (err) {
      setError('Failed to create gratitude entry');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateConflict = async () => {
    if (!conflictForm.issue.trim() || !conflictForm.resolution.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/relationship/conflict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'demo_user', // TODO: Get from auth
          ...conflictForm,
        }),
      });

      if (response.ok) {
        setConflictDialog(false);
        setConflictForm({ issue: '', resolution: '', notes: '' });
        fetchData();
      }
    } catch (err) {
      setError('Failed to create conflict resolution');
    } finally {
      setLoading(false);
    }
  };

  const moodOptions = ['excellent', 'good', 'okay', 'challenging', 'difficult'];

  return (
    <Box sx={{ p: 3 }}>
      <Typography
        variant="h4"
        gutterBottom
        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
      >
        <Favorite color="primary" /> Relationship Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Nurture your relationships with daily check-ins, gratitude practice, and
        conflict resolution.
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
          <Tab icon={<Mood />} label="Daily Check-ins" />
          <Tab icon={<Book />} label="Gratitude Journal" />
          <Tab icon={<Healing />} label="Conflict Resolution" />
        </Tabs>
      </Paper>

      {/* Daily Check-ins Tab */}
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
            <Typography variant="h6">Daily Relationship Check-ins</Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setCheckinDialog(true)}
            >
              New Check-in
            </Button>
          </Box>

          <Grid container spacing={2}>
            {checkins.map((checkin) => (
              <Grid item xs={12} md={6} key={checkin.id}>
                <Card>
                  <CardContent>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                      }}
                    >
                      <Chip
                        label={checkin.mood}
                        color={
                          checkin.mood === 'excellent'
                            ? 'success'
                            : checkin.mood === 'good'
                              ? 'primary'
                              : checkin.mood === 'okay'
                                ? 'warning'
                                : 'error'
                        }
                        size="small"
                      />
                      <Typography variant="caption" color="text.secondary">
                        {new Date(checkin.created_at).toLocaleDateString()}
                      </Typography>
                    </Box>
                    {checkin.notes && (
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        {checkin.notes}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Gratitude Journal Tab */}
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
            <Typography variant="h6">Gratitude Journal</Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setGratitudeDialog(true)}
            >
              Add Gratitude
            </Button>
          </Box>

          <Grid container spacing={2}>
            {gratitude.map((entry) => (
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
                      <Typography variant="body1">{entry.entry}</Typography>
                      {entry.is_shared && (
                        <Chip label="Shared" size="small" color="primary" />
                      )}
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(entry.created_at).toLocaleDateString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Conflict Resolution Tab */}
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
            <Typography variant="h6">Conflict Resolution</Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setConflictDialog(true)}
            >
              Add Resolution
            </Button>
          </Box>

          <Grid container spacing={2}>
            {conflicts.map((conflict) => (
              <Grid item xs={12} key={conflict.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" color="error">
                      {conflict.issue}
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{ mt: 1, fontWeight: 'bold' }}
                    >
                      Resolution: {conflict.resolution}
                    </Typography>
                    {conflict.notes && (
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        {conflict.notes}
                      </Typography>
                    )}
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ mt: 1, display: 'block' }}
                    >
                      {new Date(conflict.created_at).toLocaleDateString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Check-in Dialog */}
      <Dialog
        open={checkinDialog}
        onClose={() => setCheckinDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>New Daily Check-in</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>How are your relationships today?</InputLabel>
            <Select
              value={checkinForm.mood}
              onChange={(e) =>
                setCheckinForm({ ...checkinForm, mood: e.target.value })
              }
            >
              {moodOptions.map((mood) => (
                <MenuItem key={mood} value={mood}>
                  {mood.charAt(0).toUpperCase() + mood.slice(1)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Notes (optional)"
            value={checkinForm.notes}
            onChange={(e) =>
              setCheckinForm({ ...checkinForm, notes: e.target.value })
            }
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCheckinDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCreateCheckin}
            variant="contained"
            disabled={loading || !checkinForm.mood.trim()}
          >
            {loading ? 'Saving...' : 'Save Check-in'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Gratitude Dialog */}
      <Dialog
        open={gratitudeDialog}
        onClose={() => setGratitudeDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add Gratitude Entry</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="What are you grateful for?"
            value={gratitudeForm.entry}
            onChange={(e) =>
              setGratitudeForm({ ...gratitudeForm, entry: e.target.value })
            }
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGratitudeDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCreateGratitude}
            variant="contained"
            disabled={loading || !gratitudeForm.entry.trim()}
          >
            {loading ? 'Saving...' : 'Save Entry'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Conflict Dialog */}
      <Dialog
        open={conflictDialog}
        onClose={() => setConflictDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add Conflict Resolution</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="What was the issue?"
            value={conflictForm.issue}
            onChange={(e) =>
              setConflictForm({ ...conflictForm, issue: e.target.value })
            }
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            multiline
            rows={3}
            label="How was it resolved?"
            value={conflictForm.resolution}
            onChange={(e) =>
              setConflictForm({ ...conflictForm, resolution: e.target.value })
            }
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            multiline
            rows={2}
            label="Additional notes (optional)"
            value={conflictForm.notes}
            onChange={(e) =>
              setConflictForm({ ...conflictForm, notes: e.target.value })
            }
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConflictDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCreateConflict}
            variant="contained"
            disabled={
              loading ||
              !conflictForm.issue.trim() ||
              !conflictForm.resolution.trim()
            }
          >
            {loading ? 'Saving...' : 'Save Resolution'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RelationshipDashboard;
