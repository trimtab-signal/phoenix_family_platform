import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Divider,
} from '@mui/material';
import { Delete, Edit } from '@mui/icons-material';

interface CalendarEvent {
  id?: number;
  title: string;
  description?: string;
  event_date: string;
  start_time?: string;
  end_time?: string;
  location?: string;
  attendees?: string[];
  is_all_day?: boolean;
}

const CalendarPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<CalendarEvent>({
    title: '',
    event_date: '',
    description: '',
  });
  const [editingId, setEditingId] = useState<number | null>(null);

  const { data: eventsData = { events: [] }, isLoading } = useQuery({
    queryKey: ['calendar_events'],
    queryFn: async () => {
      const res = await axios.get('/api/calendar/events');
      return res.data || { events: [] };
    },
  });

  const createMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await axios.post(
        `/api/calendar/events?created_by=DemoUser`,
        payload
      );
      return res.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['calendar_events'] }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: any }) => {
      const res = await axios.put(
        `/api/calendar/events/${id}?updated_by=DemoUser`,
        payload
      );
      return res.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['calendar_events'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await axios.delete(`/api/calendar/events/${id}?deleted_by=DemoUser`);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['calendar_events'] }),
  });

  const handleChange = (k: keyof CalendarEvent, v: any) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  const handleSubmit = async () => {
    const payload = {
      title: form.title,
      description: form.description || '',
      event_date: form.event_date,
      start_time: form.start_time || null,
      end_time: form.end_time || null,
      location: form.location || null,
      attendees: form.attendees || [],
      is_all_day: !!form.is_all_day,
    };

    try {
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, payload });
        setEditingId(null);
      } else {
        await createMutation.mutateAsync(payload);
      }
      setForm({ title: '', event_date: '', description: '' });
    } catch (e) {
      console.error('Calendar submit error', e);
    }
  };

  const handleEdit = (ev: any) => {
    setEditingId(ev.id);
    setForm({
      title: ev.title || '',
      description: ev.description || '',
      event_date: ev.event_date || '',
      start_time: ev.start_time || '',
      end_time: ev.end_time || '',
      location: ev.location || '',
      attendees: ev.attendees || [],
      is_all_day: ev.is_all_day || false,
    });
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Family Calendar
      </Typography>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="subtitle1">Create / Edit Event</Typography>
          <div
            style={{ display: 'grid', gap: 8, gridTemplateColumns: '1fr 1fr' }}
          >
            <TextField
              label="Title"
              value={form.title}
              onChange={(
                e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
              ) => handleChange('title', e.target.value)}
            />
            <TextField
              label="Date"
              type="date"
              value={form.event_date}
              onChange={(
                e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
              ) => handleChange('event_date', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Start time"
              type="time"
              value={form.start_time || ''}
              onChange={(
                e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
              ) => handleChange('start_time', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="End time"
              type="time"
              value={form.end_time || ''}
              onChange={(
                e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
              ) => handleChange('end_time', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Location"
              value={form.location || ''}
              onChange={(
                e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
              ) => handleChange('location', e.target.value)}
            />
            <TextField
              label="Attendees (comma-separated)"
              value={(form.attendees || []).join(',')}
              onChange={(
                e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
              ) =>
                handleChange(
                  'attendees',
                  (e.target.value as string)
                    .split(',')
                    .map((s: string) => s.trim())
                )
              }
            />
            <TextField
              label="Description"
              value={form.description || ''}
              onChange={(
                e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
              ) => handleChange('description', e.target.value)}
              fullWidth
              multiline
              rows={2}
              sx={{ gridColumn: '1 / -1' }}
            />
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={!form.title || !form.event_date}
            >
              {editingId ? 'Save changes' : 'Create Event'}
            </Button>
            {editingId && (
              <Button
                variant="outlined"
                onClick={() => {
                  setEditingId(null);
                  setForm({ title: '', event_date: '', description: '' });
                }}
              >
                Cancel
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="subtitle1">Upcoming events</Typography>
          <Divider sx={{ my: 1 }} />
          {isLoading ? (
            <div>Loading...</div>
          ) : (
            <List>
              {(eventsData.events || []).map((ev: any) => (
                <ListItem
                  key={ev.id}
                  secondaryAction={
                    <div>
                      <IconButton
                        edge="end"
                        aria-label="edit"
                        onClick={() => handleEdit(ev)}
                      >
                        <Edit />
                      </IconButton>
                      <IconButton
                        edge="end"
                        aria-label="delete"
                        onClick={() => deleteMutation.mutate(ev.id)}
                      >
                        <Delete />
                      </IconButton>
                    </div>
                  }
                >
                  <ListItemText
                    primary={`${ev.title} — ${ev.event_date}${ev.start_time ? ` ${ev.start_time}` : ''}`}
                    secondary={`${ev.location || ''} ${ev.attendees ? `• ${ev.attendees.join(', ')}` : ''}`}
                  />
                </ListItem>
              ))}
              {(!eventsData.events || eventsData.events.length === 0) && (
                <ListItem>
                  <ListItemText primary="No events found" />
                </ListItem>
              )}
            </List>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default CalendarPage;
