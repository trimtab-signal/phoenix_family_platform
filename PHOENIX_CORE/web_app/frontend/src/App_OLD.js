import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  Tab,
  Tabs,
  Card,
  CardContent,
  Button,
  TextField,
  Grid,
  Chip,
  Avatar,
  Paper,
  LinearProgress,
  Alert,
  ThemeProvider,
  createTheme,
  CssBaseline,
  IconButton,
  Menu,
  MenuItem,
  FormControl,
  Select,
  InputLabel,
  CircularProgress,
  Divider,
} from '@mui/material';
import {
  Thermostat,
  Psychology,
  FamilyRestroom,
  Login,
  PersonAdd,
  ChildCare,
  Event,
  AccountBalanceWallet,
  Support,
  Schedule,
  AccountTree,
  Group,
  Celebration,
  ContactEmergency,
  Person,
  Elderly,
  LocalHospital,
  School,
  CrisisAlert,
  ContactPhone,
  Phone,
  Email,
  LocationOn,
} from '@mui/icons-material';
import { useAppStore } from './store/appStore';
import { useTemperatures, useUsers, useLearningInsights } from './api/hooks';
import axios from 'axios';
//  GORGEOUS THEME FOR NEURODIVERGENT BRAINS
const createAppTheme = (themeName) => {
  const themes = {
    default: {
      palette: {
        mode: 'light',
        primary: { main: '#667eea', light: '#8fa7f0', dark: '#4a5bb8' },
        secondary: { main: '#764ba2', light: '#9b7bc4', dark: '#533371' },
        success: { main: '#4facfe' },
        warning: { main: '#f8b500' },
        error: { main: '#ff6b6b' },
        background: { default: '#f8f9fa', paper: '#ffffff' },
      },
      name: ' Default',
    },
    dark: {
      palette: {
        mode: 'dark',
        primary: { main: '#90caf9', light: '#e3f2fd', dark: '#42a5f5' },
        secondary: { main: '#f48fb1', light: '#fce4ec', dark: '#c2185b' },
        success: { main: '#81c784' },
        warning: { main: '#ffb74d' },
        error: { main: '#e57373' },
        background: { default: '#121212', paper: '#1e1e1e' },
      },
      name: ' Dark Mode',
    },
    calm: {
      palette: {
        mode: 'light',
        primary: { main: '#4a90e2', light: '#6ba3f0', dark: '#357abd' },
        secondary: { main: '#7b68ee', light: '#9b8af0', dark: '#5a4fcf' },
        success: { main: '#50c878' },
        warning: { main: '#f4a460' },
        error: { main: '#ff7f7f' },
        background: { default: '#f0f8ff', paper: '#ffffff' },
      },
      name: ' Calm Blue',
    },
    playful: {
      palette: {
        mode: 'light',
        primary: { main: '#ff6b9d', light: '#ff9bc1', dark: '#e6397c' },
        secondary: { main: '#4ecdc4', light: '#7dd8d1', dark: '#26a69a' },
        success: { main: '#ffd93d' },
        warning: { main: '#ff8c42' },
        error: { main: '#ff6b6b' },
        background: { default: '#fff5f7', paper: '#ffffff' },
      },
      name: ' Playful Pink',
    },
    nature: {
      palette: {
        mode: 'light',
        primary: { main: '#2e7d32', light: '#4caf50', dark: '#1b5e20' },
        secondary: { main: '#8bc34a', light: '#bef67a', dark: '#689f38' },
        success: { main: '#4caf50' },
        warning: { main: '#ff9800' },
        error: { main: '#f44336' },
        background: { default: '#f1f8e9', paper: '#ffffff' },
      },
      name: ' Nature Green',
    },
  };

  const themeConfig = themes[themeName] || themes.default;

  return createTheme({
    ...themeConfig,
    typography: {
      fontFamily: '"Segoe UI", "Roboto", "Helvetica", "Arial", sans-serif',
      h3: { fontWeight: 700 },
      h4: { fontWeight: 600 },
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.2)',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: '12px',
            textTransform: 'none',
            fontWeight: 600,
            padding: '12px 24px',
          },
        },
      },
    },
  });
};

//  TEMPERATURE LEVELS WITH GORGEOUS STYLING
const TEMPERATURE_LEVELS = {
  '-3': { name: 'ICE COLD', color: '#1e3a8a', emoji: '' },
  '-2': { name: 'COLD', color: '#3b82f6', emoji: '' },
  '-1': { name: 'COOL', color: '#60a5fa', emoji: '' },
  0: { name: 'NEUTRAL', color: '#6b7280', emoji: '' },
  1: { name: 'WARM', color: '#fbbf24', emoji: '' },
  2: { name: 'HOT', color: '#f59e0b', emoji: '' },
  3: { name: 'BOILING', color: '#dc2626', emoji: '' },
};

// User and Game types removed - using plain JavaScript objects

const API_BASE = 'http://localhost:8000/api';

function App() {
  // Modern state management with Zustand
  const {
    currentTab,
    setCurrentTab,
    theme: currentTheme,
    setTheme: setCurrentTheme,
    user,
    setUser,
    isLoading,
    setIsLoading,
  } = useAppStore();

  // TanStack Query hooks for API data
  const { data: temperatureData } = useTemperatures();
  const { data: users } = useUsers();
  const { data: insights } = useLearningInsights();

  // Local state for forms and UI
  const [heatmap, setHeatmap] = useState([]);
  const [availableGames, setAvailableGames] = useState([]);

  //  CREATE THEME BASED ON CURRENT SELECTION
  const theme = createAppTheme(currentTheme);

  //  Authentication Forms
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    username: '',
    email: '',
    password: '',
  });

  //  FAMILY PROFILE STATE
  const [familyProfiles, setFamilyProfiles] = useState([]);
  const [selectedFamilyProfile, setSelectedFamilyProfile] = useState(null);
  const [showFamilySetup, setShowFamilySetup] = useState(false);
  const [familyTypes, setFamilyTypes] = useState({});
  const [newFamilyForm, setNewFamilyForm] = useState({
    family_name: '',
    family_type: 'nuclear',
    parent_count: 1,
    child_count: 0,
    adult_count: 1,
    senior_count: 0,
  });

  //  THEME FUNCTIONS
  const changeTheme = (newTheme) => {
    setCurrentTheme(newTheme);
    localStorage.setItem('familyTheme', newTheme);
    // Force re-render with new theme
    window.location.reload();
  };

  useEffect(() => {
    if (user) {
      fetchHeatmap();
      fetchAvailableGames(); // Load games for kids zone
    }
  }, [user]);

  // Legacy functions for data not yet migrated to TanStack Query
  const fetchHeatmap = async () => {
    try {
      const response = await axios.get(`${API_BASE}/temperature/heatmap`);
      setHeatmap(response.data.heatmap);
    } catch (error) {
      console.error('Error fetching heatmap:', error);
    }
  };

  const fetchAvailableGames = async () => {
    try {
      const response = await axios.get(`${API_BASE}/games/available`);
      setAvailableGames(response.data.games || []);
    } catch (error) {
      console.error('Error fetching games:', error);
      // Fallback to static games list
      setAvailableGames([
        { id: 'bubble', name: 'Bubble Pop', emoji: '🫧' },
        { id: 'pattern', name: 'Pattern Match', emoji: '🎯' },
        { id: 'logic', name: 'Logic Puzzle', emoji: '🧩' },
        { id: 'math', name: 'Math Adventure', emoji: '🔢' },
        { id: 'memory', name: 'Memory Game', emoji: '🧠' },
        { id: 'reading', name: 'Reading Quest', emoji: '📚' },
        { id: 'word', name: 'Word Builder', emoji: '📝' },
      ]);
    }
  };

  const addKidsEmotion = async (childName, emotion, notes) => {
    try {
      await axios.post(`${API_BASE}/kids/emotions`, {
        child_name: childName,
        emotion: emotion,
        notes: notes,
      });
      // We can add a refetch for emotions here if we add a hook for it
    } catch (error) {
      console.error('Error adding emotion:', error);
    }
  };

  const startGame = (gameId) => {
    // For now, just show an alert. In a real implementation, this would navigate to the game
    alert(`Starting game: ${gameId}!`);
  };

  const handleLogin = async () => {
    try {
      setIsLoading(true);
      const response = await axios.post(`${API_BASE}/auth/login`, loginForm);
      setUser(response.data.user);
      // After login, fetch family profiles
      await fetchFamilyProfiles();
      // Don't set currentTab here - let useEffect handle the flow
    } catch (error) {
      alert(
        'Login failed: ' + (error.response?.data?.message || error.message)
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    try {
      setIsLoading(true);
      const response = await axios.post(
        `${API_BASE}/auth/register`,
        registerForm
      );
      alert('Registration successful! Please login.');
      setCurrentTab(0); // Switch to login
    } catch (error) {
      alert(
        'Registration failed: ' +
          (error.response?.data?.message || error.message)
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setSelectedFamilyProfile(null);
    setShowFamilySetup(false);
    setCurrentTab(0);
  };

  // FAMILY PROFILE FUNCTIONS
  const fetchFamilyProfiles = async () => {
    if (!user) return;
    try {
      const response = await axios.get(
        `${API_BASE}/family-profiles?created_by=${user.id}`
      );
      setFamilyProfiles(response.data.profiles || []);
    } catch (error) {
      console.error('Error fetching family profiles:', error);
    }
  };

  const fetchFamilyTypes = async () => {
    try {
      const response = await axios.get(`${API_BASE}/family-types`);
      setFamilyTypes(response.data.family_types || {});
    } catch (error) {
      console.error('Error fetching family types:', error);
    }
  };

  const createFamilyProfile = async () => {
    try {
      setIsLoading(true);
      const profileData = {
        ...newFamilyForm,
        created_by: user.id,
      };
      const response = await axios.post(
        `${API_BASE}/family-profiles`,
        profileData
      );
      await fetchFamilyProfiles();
      setNewFamilyForm({
        family_name: '',
        family_type: 'nuclear',
        parent_count: 1,
        child_count: 0,
        adult_count: 1,
        senior_count: 0,
      });
      alert('Family profile created successfully!');
    } catch (error) {
      alert(
        'Failed to create family profile: ' +
          (error.response?.data?.detail || error.message)
      );
    } finally {
      setIsLoading(false);
    }
  };

  const selectFamilyProfile = (profile) => {
    setSelectedFamilyProfile(profile);
    setShowFamilySetup(false);
    // Store selected profile in localStorage
    localStorage.setItem('selectedFamilyProfile', JSON.stringify(profile));
  };

  // Load family profile on component mount
  useEffect(() => {
    const savedProfile = localStorage.getItem('selectedFamilyProfile');
    if (savedProfile) {
      setSelectedFamilyProfile(JSON.parse(savedProfile));
    }
    fetchFamilyTypes();
  }, []);

  // Handle family profile flow after login
  useEffect(() => {
    if (user) {
      if (!selectedFamilyProfile) {
        if (familyProfiles.length === 0) {
          // No profiles exist - show setup
          setShowFamilySetup(true);
        } else {
          // Profiles exist but none selected - show selection
          setShowFamilySetup(true);
        }
      } else {
        // Profile already selected - proceed to main app
        setShowFamilySetup(false);
        setCurrentTab(2); // Start with Kids Zone
      }
    }
  }, [user, familyProfiles, selectedFamilyProfile]);

  // Determine tabs based on family type
  const getTabsForFamilyType = (familyType) => {
    const baseTabs = [
      { icon: <ChildCare />, label: 'Kids Zone', id: 2 },
      { icon: <Thermostat />, label: 'Temperature Heatmap', id: 3 },
      { icon: <Psychology />, label: 'AI Insights', id: 4 },
      { icon: <FamilyRestroom />, label: 'Family Profile', id: 5 },
    ];

    const familySpecificTabs = {
      coparenting: [
        { icon: <Event />, label: 'Custody Calendar', id: 6 },
        { icon: <AccountBalanceWallet />, label: 'Expense Sharing', id: 7 },
      ],
      single_parent: [
        { icon: <Support />, label: 'Support Network', id: 8 },
        { icon: <Schedule />, label: 'Respite Care', id: 9 },
      ],
      blended: [
        { icon: <AccountTree />, label: 'Family Tree', id: 10 },
        { icon: <Group />, label: 'Step Family', id: 11 },
      ],
      extended: [
        { icon: <AccountTree />, label: 'Family Tree', id: 12 },
        { icon: <Celebration />, label: 'Traditions', id: 13 },
      ],
      chosen_family: [
        { icon: <Group />, label: 'Chosen Family', id: 14 },
        { icon: <ContactEmergency />, label: 'Emergency Contacts', id: 15 },
      ],
    };

    return [...baseTabs, ...(familySpecificTabs[familyType] || [])];
  };

  // ==========================================
  // FAMILY-SPECIFIC TAB COMPONENTS
  // ==========================================

  // COPARENTING COMPONENTS
  const CoparentingCalendarTab = () => (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography
        variant="h3"
        align="center"
        gutterBottom
        sx={{ color: '#667eea' }}
      >
        Custody Calendar
      </Typography>
      <Typography
        variant="h5"
        align="center"
        gutterBottom
        sx={{ color: 'text.secondary' }}
      >
        Manage shared custody arrangements and schedules
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Card elevation={4}>
            <CardContent>
              <Typography variant="h4" gutterBottom>
                Weekly Custody Schedule
              </Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>
                Set up your custody schedule to coordinate with your coparent.
              </Typography>
              <Alert severity="info">
                Custody calendar feature coming soon! This will include shared
                calendar integration, custody exchange reminders, and holiday
                scheduling.
              </Alert>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );

  const ExpenseSharingTab = () => (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography
        variant="h3"
        align="center"
        gutterBottom
        sx={{ color: '#667eea' }}
      >
        Expense Sharing
      </Typography>
      <Typography
        variant="h5"
        align="center"
        gutterBottom
        sx={{ color: 'text.secondary' }}
      >
        Track and split shared expenses fairly
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Card elevation={4}>
            <CardContent>
              <Typography variant="h4" gutterBottom>
                Shared Expenses
              </Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>
                Keep track of expenses that need to be split between parents.
              </Typography>
              <Alert severity="info">
                Expense sharing feature coming soon! This will include automatic
                expense splitting, payment tracking, and financial transparency
                tools.
              </Alert>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );

  // SINGLE PARENT COMPONENTS
  const SupportNetworkTab = () => (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography
        variant="h3"
        align="center"
        gutterBottom
        sx={{ color: '#667eea' }}
      >
        Support Network
      </Typography>
      <Typography
        variant="h5"
        align="center"
        gutterBottom
        sx={{ color: 'text.secondary' }}
      >
        Connect with your support system
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Card elevation={4}>
            <CardContent>
              <Typography variant="h4" gutterBottom>
                Your Support Team
              </Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>
                Build and maintain your network of trusted supporters.
              </Typography>
              <Alert severity="info">
                Support network feature coming soon! This will include contact
                management, availability scheduling, and emergency contact
                coordination.
              </Alert>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );

  const RespiteCareTab = () => (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography
        variant="h3"
        align="center"
        gutterBottom
        sx={{ color: '#667eea' }}
      >
        Respite Care
      </Typography>
      <Typography
        variant="h5"
        align="center"
        gutterBottom
        sx={{ color: 'text.secondary' }}
      >
        Plan and schedule backup childcare
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Card elevation={4}>
            <CardContent>
              <Typography variant="h4" gutterBottom>
                Care Backup Planning
              </Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>
                Arrange reliable backup care when you need a break.
              </Typography>
              <Alert severity="info">
                Respite care feature coming soon! This will include caregiver
                scheduling, availability management, and care history tracking.
              </Alert>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );

  // BLENDED FAMILY COMPONENTS
  const StepFamilyTab = () => (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography
        variant="h3"
        align="center"
        gutterBottom
        sx={{ color: '#667eea' }}
      >
        Step Family Dynamics
      </Typography>
      <Typography
        variant="h5"
        align="center"
        gutterBottom
        sx={{ color: 'text.secondary' }}
      >
        Navigate step-parent and step-child relationships
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Card elevation={4}>
            <CardContent>
              <Typography variant="h4" gutterBottom>
                Relationship Building
              </Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>
                Tools and resources for building strong step family connections.
              </Typography>
              <Alert severity="info">
                Step family tools coming soon! This will include relationship
                mapping, communication guides, and integration planning
                resources.
              </Alert>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );

  // EXTENDED FAMILY COMPONENTS
  const TraditionsTab = () => (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography
        variant="h3"
        align="center"
        gutterBottom
        sx={{ color: '#667eea' }}
      >
        Family Traditions
      </Typography>
      <Typography
        variant="h5"
        align="center"
        gutterBottom
        sx={{ color: 'text.secondary' }}
      >
        Preserve and celebrate your family heritage
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Card elevation={4}>
            <CardContent>
              <Typography variant="h4" gutterBottom>
                Cultural & Family Traditions
              </Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>
                Document and maintain important family traditions and cultural
                practices.
              </Typography>
              <Alert severity="info">
                Traditions tracking coming soon! This will include tradition
                calendars, photo galleries, and multi-generational storytelling
                tools.
              </Alert>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );

  // CHOSEN FAMILY COMPONENTS
  const ChosenFamilyTab = () => (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography
        variant="h3"
        align="center"
        gutterBottom
        sx={{ color: '#667eea' }}
      >
        Chosen Family
      </Typography>
      <Typography
        variant="h5"
        align="center"
        gutterBottom
        sx={{ color: 'text.secondary' }}
      >
        Celebrate the family you've chosen
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Card elevation={4}>
            <CardContent>
              <Typography variant="h4" gutterBottom>
                Your Chosen Family
              </Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>
                Honor the special bonds that make your chosen family unique.
              </Typography>
              <Alert severity="info">
                Chosen family features coming soon! This will include
                relationship stories, support role definitions, and chosen
                family milestone tracking.
              </Alert>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );

  // SHARED COMPONENTS
  const FamilyTreeTab = () => (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography
        variant="h3"
        align="center"
        gutterBottom
        sx={{ color: '#667eea' }}
      >
        Family Tree
      </Typography>
      <Typography
        variant="h5"
        align="center"
        gutterBottom
        sx={{ color: 'text.secondary' }}
      >
        Visualize your family connections and relationships
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Card elevation={4}>
            <CardContent>
              <Typography variant="h4" gutterBottom>
                Family Relationship Map
              </Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>
                See how everyone in your family is connected.
              </Typography>
              <Alert severity="info">
                Interactive family tree coming soon! This will include visual
                relationship mapping, generational views, and relationship
                strength indicators.
              </Alert>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );

  const EmergencyContactsTab = () => {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newContact, setNewContact] = useState({
      contact_name: '',
      relationship: '',
      phone_primary: '',
      phone_secondary: '',
      email: '',
      address: '',
      priority_level: 'medium',
      notes: '',
    });

    useEffect(() => {
      if (selectedFamilyProfile) {
        fetchEmergencyContacts();
      }
    }, [selectedFamilyProfile]);

    const fetchEmergencyContacts = async () => {
      try {
        const response = await fetch(
          `http://localhost:8000/api/emergency-contacts/${selectedFamilyProfile.id}`
        );
        const data = await response.json();
        setContacts(data.contacts || []);
      } catch (error) {
        console.error('Failed to fetch emergency contacts:', error);
      } finally {
        setLoading(false);
      }
    };

    const handleAddContact = async () => {
      try {
        const contactData = {
          ...newContact,
          family_profile_id: selectedFamilyProfile.id,
          created_by: user.id,
        };

        const response = await fetch(
          'http://localhost:8000/api/emergency-contacts',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(contactData),
          }
        );

        if (response.ok) {
          setNewContact({
            contact_name: '',
            relationship: '',
            phone_primary: '',
            phone_secondary: '',
            email: '',
            address: '',
            priority_level: 'medium',
            notes: '',
          });
          setShowAddForm(false);
          fetchEmergencyContacts();
        }
      } catch (error) {
        console.error('Failed to add emergency contact:', error);
      }
    };

    const getPriorityColor = (priority) => {
      switch (priority) {
        case 'high':
          return '#f44336';
        case 'medium':
          return '#ff9800';
        case 'low':
          return '#4caf50';
        default:
          return '#9e9e9e';
      }
    };

    const getRelationshipIcon = (relationship) => {
      switch (relationship) {
        case 'parent':
          return <Person />;
        case 'sibling':
          return <Group />;
        case 'grandparent':
          return <Elderly />;
        case 'doctor':
          return <LocalHospital />;
        case 'school':
          return <School />;
        case 'emergency_service':
          return <CrisisAlert />;
        default:
          return <ContactPhone />;
      }
    };

    if (loading) {
      return (
        <Container maxWidth="lg" sx={{ mt: 4 }}>
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight="200px"
          >
            <CircularProgress />
          </Box>
        </Container>
      );
    }

    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography
          variant="h3"
          align="center"
          gutterBottom
          sx={{ color: '#667eea' }}
        >
          Emergency Contacts
        </Typography>
        <Typography
          variant="h5"
          align="center"
          gutterBottom
          sx={{ color: 'text.secondary' }}
        >
          Keep important contact information organized and accessible
        </Typography>

        <Grid container spacing={4}>
          {/* Add New Contact Button */}
          <Grid item xs={12}>
            <Box display="flex" justifyContent="center" mb={2}>
              <Button
                variant="contained"
                startIcon={<PersonAdd />}
                onClick={() => setShowAddForm(!showAddForm)}
                sx={{ borderRadius: 28, px: 4 }}
              >
                {showAddForm ? 'Cancel' : 'Add Emergency Contact'}
              </Button>
            </Box>
          </Grid>

          {/* Add Contact Form */}
          {showAddForm && (
            <Grid item xs={12}>
              <Card elevation={4}>
                <CardContent>
                  <Typography variant="h5" gutterBottom>
                    Add New Emergency Contact
                  </Typography>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Contact Name"
                        value={newContact.contact_name}
                        onChange={(e) =>
                          setNewContact({
                            ...newContact,
                            contact_name: e.target.value,
                          })
                        }
                        required
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth required>
                        <InputLabel>Relationship</InputLabel>
                        <Select
                          value={newContact.relationship}
                          onChange={(e) =>
                            setNewContact({
                              ...newContact,
                              relationship: e.target.value,
                            })
                          }
                        >
                          <MenuItem value="parent">Parent</MenuItem>
                          <MenuItem value="sibling">Sibling</MenuItem>
                          <MenuItem value="grandparent">Grandparent</MenuItem>
                          <MenuItem value="friend">Friend</MenuItem>
                          <MenuItem value="neighbor">Neighbor</MenuItem>
                          <MenuItem value="doctor">Doctor</MenuItem>
                          <MenuItem value="school">School</MenuItem>
                          <MenuItem value="emergency_service">
                            Emergency Service
                          </MenuItem>
                          <MenuItem value="other">Other</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Primary Phone"
                        value={newContact.phone_primary}
                        onChange={(e) =>
                          setNewContact({
                            ...newContact,
                            phone_primary: e.target.value,
                          })
                        }
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Secondary Phone"
                        value={newContact.phone_secondary}
                        onChange={(e) =>
                          setNewContact({
                            ...newContact,
                            phone_secondary: e.target.value,
                          })
                        }
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Email"
                        type="email"
                        value={newContact.email}
                        onChange={(e) =>
                          setNewContact({
                            ...newContact,
                            email: e.target.value,
                          })
                        }
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth>
                        <InputLabel>Priority Level</InputLabel>
                        <Select
                          value={newContact.priority_level}
                          onChange={(e) =>
                            setNewContact({
                              ...newContact,
                              priority_level: e.target.value,
                            })
                          }
                        >
                          <MenuItem value="high">High</MenuItem>
                          <MenuItem value="medium">Medium</MenuItem>
                          <MenuItem value="low">Low</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Address"
                        multiline
                        rows={2}
                        value={newContact.address}
                        onChange={(e) =>
                          setNewContact({
                            ...newContact,
                            address: e.target.value,
                          })
                        }
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Notes"
                        multiline
                        rows={2}
                        value={newContact.notes}
                        onChange={(e) =>
                          setNewContact({
                            ...newContact,
                            notes: e.target.value,
                          })
                        }
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Box display="flex" gap={2} justifyContent="center">
                        <Button variant="contained" onClick={handleAddContact}>
                          Add Contact
                        </Button>
                        <Button
                          variant="outlined"
                          onClick={() => setShowAddForm(false)}
                        >
                          Cancel
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Emergency Contacts List */}
          {contacts.length === 0 ? (
            <Grid item xs={12}>
              <Card elevation={4}>
                <CardContent sx={{ textAlign: 'center', py: 6 }}>
                  <ContactEmergency
                    sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }}
                  />
                  <Typography variant="h5" gutterBottom>
                    No Emergency Contacts Yet
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 3 }}>
                    Add emergency contacts to ensure your family has quick
                    access to important phone numbers and information.
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<PersonAdd />}
                    onClick={() => setShowAddForm(true)}
                  >
                    Add Your First Contact
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ) : (
            contacts.map((contact) => (
              <Grid item xs={12} md={6} key={contact.id}>
                <Card elevation={3} sx={{ height: '100%' }}>
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Avatar
                        sx={{
                          bgcolor: getPriorityColor(contact.priority_level),
                          mr: 2,
                        }}
                      >
                        {getRelationshipIcon(contact.relationship)}
                      </Avatar>
                      <Box flexGrow={1}>
                        <Typography variant="h6">
                          {contact.contact_name}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            textTransform: 'capitalize',
                            color: 'text.secondary',
                          }}
                        >
                          {contact.relationship.replace('_', ' ')}
                        </Typography>
                      </Box>
                      <Chip
                        label={contact.priority_level.toUpperCase()}
                        size="small"
                        sx={{
                          bgcolor: getPriorityColor(contact.priority_level),
                          color: 'white',
                          fontWeight: 'bold',
                        }}
                      />
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    <Box sx={{ mb: 2 }}>
                      {contact.phone_primary && (
                        <Box display="flex" alignItems="center" mb={1}>
                          <Phone
                            sx={{
                              mr: 1,
                              color: 'text.secondary',
                              fontSize: 18,
                            }}
                          />
                          <Typography variant="body2">
                            {contact.phone_primary}
                          </Typography>
                        </Box>
                      )}
                      {contact.email && (
                        <Box display="flex" alignItems="center" mb={1}>
                          <Email
                            sx={{
                              mr: 1,
                              color: 'text.secondary',
                              fontSize: 18,
                            }}
                          />
                          <Typography variant="body2">
                            {contact.email}
                          </Typography>
                        </Box>
                      )}
                      {contact.address && (
                        <Box display="flex" alignItems="center" mb={1}>
                          <LocationOn
                            sx={{
                              mr: 1,
                              color: 'text.secondary',
                              fontSize: 18,
                            }}
                          />
                          <Typography variant="body2">
                            {contact.address}
                          </Typography>
                        </Box>
                      )}
                    </Box>

                    {contact.notes && (
                      <Typography
                        variant="body2"
                        sx={{ fontStyle: 'italic', color: 'text.secondary' }}
                      >
                        {contact.notes}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      </Container>
    );
  };

  const currentTabs = selectedFamilyProfile
    ? getTabsForFamilyType(selectedFamilyProfile.family_type)
    : [];
  //  FAMILY SETUP COMPONENT
  const FamilySetupTab = () => (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography
        variant="h3"
        align="center"
        gutterBottom
        sx={{ color: '#667eea' }}
      >
        Welcome to Your Family Platform!
      </Typography>
      <Typography
        variant="h5"
        align="center"
        gutterBottom
        sx={{ color: 'text.secondary', mb: 4 }}
      >
        Let's set up your family profile to personalize your experience
      </Typography>

      <Grid container spacing={4}>
        {/* Existing Family Profiles */}
        {familyProfiles.length > 0 && (
          <Grid item xs={12}>
            <Card elevation={4}>
              <CardContent>
                <Typography variant="h4" gutterBottom>
                  Your Family Profiles
                </Typography>
                <Typography variant="body1" sx={{ mb: 3 }}>
                  Select an existing family profile or create a new one:
                </Typography>
                <Grid container spacing={2}>
                  {familyProfiles.map((profile) => (
                    <Grid item xs={12} md={6} key={profile.id}>
                      <Card
                        elevation={2}
                        sx={{
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            elevation: 8,
                            transform: 'translateY(-4px)',
                          },
                        }}
                        onClick={() => selectFamilyProfile(profile)}
                      >
                        <CardContent>
                          <Typography variant="h5" gutterBottom>
                            {profile.family_name}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              textTransform: 'capitalize',
                              color: 'primary.main',
                            }}
                          >
                            {profile.family_type.replace('_', ' ')} Family
                          </Typography>
                          <Typography variant="body2" sx={{ mt: 1 }}>
                            {profile.parent_count} parent
                            {profile.parent_count !== 1 ? 's' : ''},{' '}
                            {profile.child_count} child
                            {profile.child_count !== 1 ? 'ren' : ''}
                          </Typography>
                          <Typography variant="body2">
                            {profile.adult_count} adult
                            {profile.adult_count !== 1 ? 's' : ''},{' '}
                            {profile.senior_count} senior
                            {profile.senior_count !== 1 ? 's' : ''}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Create New Family Profile */}
        <Grid item xs={12}>
          <Card elevation={4}>
            <CardContent>
              <Typography variant="h4" gutterBottom>
                Create New Family Profile
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Family Name"
                    variant="outlined"
                    value={newFamilyForm.family_name}
                    onChange={(e) =>
                      setNewFamilyForm({
                        ...newFamilyForm,
                        family_name: e.target.value,
                      })
                    }
                    placeholder="e.g., The Smith Family"
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Family Type</InputLabel>
                    <Select
                      value={newFamilyForm.family_type}
                      onChange={(e) =>
                        setNewFamilyForm({
                          ...newFamilyForm,
                          family_type: e.target.value,
                        })
                      }
                    >
                      {Object.entries(familyTypes).map(([key, type]) => (
                        <MenuItem key={key} value={key}>
                          {type.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {newFamilyForm.family_type &&
                  familyTypes[newFamilyForm.family_type] && (
                    <Grid item xs={12}>
                      <Alert severity="info">
                        <Typography variant="body2">
                          <strong>
                            {familyTypes[newFamilyForm.family_type].name}:
                          </strong>{' '}
                          {familyTypes[newFamilyForm.family_type].description}
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 1 }}>
                          <strong>Features:</strong>{' '}
                          {familyTypes[newFamilyForm.family_type].features.join(
                            ', '
                          )}
                        </Typography>
                      </Alert>
                    </Grid>
                  )}

                <Grid item xs={6} md={3}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Parents"
                    variant="outlined"
                    value={newFamilyForm.parent_count}
                    onChange={(e) =>
                      setNewFamilyForm({
                        ...newFamilyForm,
                        parent_count: parseInt(e.target.value) || 0,
                      })
                    }
                    inputProps={{ min: 0, max: 10 }}
                  />
                </Grid>

                <Grid item xs={6} md={3}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Children"
                    variant="outlined"
                    value={newFamilyForm.child_count}
                    onChange={(e) =>
                      setNewFamilyForm({
                        ...newFamilyForm,
                        child_count: parseInt(e.target.value) || 0,
                      })
                    }
                    inputProps={{ min: 0, max: 20 }}
                  />
                </Grid>

                <Grid item xs={6} md={3}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Adults"
                    variant="outlined"
                    value={newFamilyForm.adult_count}
                    onChange={(e) =>
                      setNewFamilyForm({
                        ...newFamilyForm,
                        adult_count: parseInt(e.target.value) || 0,
                      })
                    }
                    inputProps={{ min: 0, max: 20 }}
                  />
                </Grid>

                <Grid item xs={6} md={3}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Seniors"
                    variant="outlined"
                    value={newFamilyForm.senior_count}
                    onChange={(e) =>
                      setNewFamilyForm({
                        ...newFamilyForm,
                        senior_count: parseInt(e.target.value) || 0,
                      })
                    }
                    inputProps={{ min: 0, max: 10 }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    onClick={createFamilyProfile}
                    disabled={isLoading || !newFamilyForm.family_name.trim()}
                    sx={{ mt: 2 }}
                  >
                    {isLoading ? 'Creating...' : 'Create Family Profile'}
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
  const LoginTab = () => (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Card elevation={4}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" align="center" gutterBottom>
            Family Login
          </Typography>
          <TextField
            fullWidth
            label="Username"
            variant="outlined"
            margin="normal"
            value={loginForm.username}
            onChange={(e) =>
              setLoginForm({ ...loginForm, username: e.target.value })
            }
          />
          <TextField
            fullWidth
            label="Password"
            type="password"
            variant="outlined"
            margin="normal"
            value={loginForm.password}
            onChange={(e) =>
              setLoginForm({ ...loginForm, password: e.target.value })
            }
          />
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleLogin}
            disabled={isLoading}
            sx={{ mt: 2 }}
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </Button>
        </CardContent>
      </Card>
    </Container>
  );

  //  REGISTER TAB COMPONENT
  const RegisterTab = () => (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Card elevation={4}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" align="center" gutterBottom>
            Join Family
          </Typography>
          <TextField
            fullWidth
            label="Username"
            variant="outlined"
            margin="normal"
            value={registerForm.username}
            onChange={(e) =>
              setRegisterForm({ ...registerForm, username: e.target.value })
            }
          />
          <TextField
            fullWidth
            label="Email"
            type="email"
            variant="outlined"
            margin="normal"
            value={registerForm.email}
            onChange={(e) =>
              setRegisterForm({ ...registerForm, email: e.target.value })
            }
          />
          <TextField
            fullWidth
            label="Password"
            type="password"
            variant="outlined"
            margin="normal"
            value={registerForm.password}
            onChange={(e) =>
              setRegisterForm({ ...registerForm, password: e.target.value })
            }
          />
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleRegister}
            disabled={isLoading}
            sx={{ mt: 2 }}
          >
            {isLoading ? 'Registering...' : 'Register'}
          </Button>
        </CardContent>
      </Card>
    </Container>
  );
  //  KIDS ZONE TAB COMPONENT
  const KidsZoneTab = () => {
    const [emotionForm, setEmotionForm] = useState({
      childName: '',
      emotion: '',
      notes: '',
    });

    const emotionOptions = [
      { emoji: '', name: 'Happy', desc: 'Feeling great!' },
      { emoji: '', name: 'Sad', desc: 'Feeling down' },
      { emoji: '', name: 'Angry', desc: 'Feeling mad' },
      { emoji: '', name: 'Calm', desc: 'Feeling peaceful' },
      { emoji: '', name: 'Scared', desc: 'Feeling worried' },
      { emoji: '', name: 'Excited', desc: 'Super excited!' },
      { emoji: '', name: 'Love', desc: 'Feeling loved' },
    ];

    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography
          variant="h3"
          align="center"
          gutterBottom
          sx={{ color: '#ff6b9d' }}
        >
          Kids Zone
        </Typography>

        <Grid container spacing={4}>
          {/* Emotion Tracker */}
          <Grid item xs={12} md={6}>
            <Card
              elevation={4}
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
              }}
            >
              <CardContent>
                <Typography variant="h4" gutterBottom>
                  My Feelings
                </Typography>

                <TextField
                  fullWidth
                  label="Child's Name"
                  variant="outlined"
                  margin="normal"
                  value={emotionForm.childName}
                  onChange={(e) =>
                    setEmotionForm({
                      ...emotionForm,
                      childName: e.target.value,
                    })
                  }
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'rgba(255,255,255,0.1)',
                      '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                      '&:hover fieldset': {
                        borderColor: 'rgba(255,255,255,0.5)',
                      },
                    },
                    '& .MuiInputLabel-root': { color: 'white' },
                    '& .MuiInputBase-input': { color: 'white' },
                  }}
                />

                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  How are you feeling?
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={1} sx={{ mb: 2 }}>
                  {emotionOptions.map((emotion) => (
                    <Button
                      key={emotion.emoji}
                      variant={
                        emotionForm.emotion === emotion.emoji
                          ? 'contained'
                          : 'outlined'
                      }
                      onClick={() =>
                        setEmotionForm({
                          ...emotionForm,
                          emotion: emotion.emoji,
                        })
                      }
                      sx={{
                        minWidth: '120px',
                        backgroundColor:
                          emotionForm.emotion === emotion.emoji
                            ? '#ff6b9d'
                            : 'rgba(255,255,255,0.1)',
                        borderColor: 'rgba(255,255,255,0.3)',
                        color: 'white',
                        '&:hover': { backgroundColor: '#ff6b9d', opacity: 0.8 },
                      }}
                    >
                      {emotion.emoji} {emotion.name}
                    </Button>
                  ))}
                </Box>

                <TextField
                  fullWidth
                  label="Tell us more (optional)"
                  multiline
                  rows={2}
                  variant="outlined"
                  value={emotionForm.notes}
                  onChange={(e) =>
                    setEmotionForm({ ...emotionForm, notes: e.target.value })
                  }
                  sx={{
                    mb: 2,
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'rgba(255,255,255,0.1)',
                      '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                      '&:hover fieldset': {
                        borderColor: 'rgba(255,255,255,0.5)',
                      },
                    },
                    '& .MuiInputLabel-root': { color: 'white' },
                    '& .MuiInputBase-input': { color: 'white' },
                  }}
                />

                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  onClick={() => {
                    if (emotionForm.childName && emotionForm.emotion) {
                      addKidsEmotion(
                        emotionForm.childName,
                        emotionForm.emotion,
                        emotionForm.notes
                      );
                      setEmotionForm({ childName: '', emotion: '', notes: '' });
                    } else {
                      alert('Please enter child name and select an emotion!');
                    }
                  }}
                  sx={{
                    backgroundColor: '#ff477e',
                    '&:hover': { backgroundColor: '#ff477e' },
                  }}
                >
                  Record My Feeling
                </Button>
              </CardContent>
            </Card>
          </Grid>

          {/* Games Zone */}
          <Grid item xs={12} md={6}>
            <Card
              elevation={4}
              sx={{
                background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                color: 'white',
              }}
            >
              <CardContent>
                <Typography variant="h4" gutterBottom>
                  Games Zone
                </Typography>

                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  Choose a game to play:
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={1} sx={{ mb: 2 }}>
                  {availableGames.map((game) => (
                    <Button
                      key={game.id}
                      variant="outlined"
                      onClick={() => startGame(game.id)}
                      sx={{
                        minWidth: '120px',
                        color: 'white',
                        borderColor: 'rgba(255,255,255,0.3)',
                        '&:hover': {
                          backgroundColor: 'rgba(255,255,255,0.1)',
                          borderColor: 'rgba(255,255,255,0.5)',
                        },
                      }}
                    >
                      {game.emoji} {game.name}
                    </Button>
                  ))}
                </Box>

                <Typography variant="body2" sx={{ mt: 2, opacity: 0.8 }}>
                  Games help develop skills and earn rewards!
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    );
  };
  //  HEATMAP TAB COMPONENT
  const HeatmapTab = () => (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h3" align="center" gutterBottom>
        Family Temperature Heatmap
      </Typography>

      <Grid container spacing={3}>
        {users.map((familyMember) => {
          const tempData = heatmap.find((h) => h.user_id === familyMember.id);
          const tempLevel = tempData ? tempData.temperature_level : 0;
          const tempInfo =
            TEMPERATURE_LEVELS[tempLevel] || TEMPERATURE_LEVELS['0'];

          return (
            <Grid item xs={12} sm={6} md={4} key={familyMember.id}>
              <Card elevation={4}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      mx: 'auto',
                      mb: 2,
                      bgcolor: tempInfo.color,
                    }}
                  >
                    <Typography variant="h3">{tempInfo.emoji}</Typography>
                  </Avatar>
                  <Typography variant="h5" gutterBottom>
                    {familyMember.username}
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{ color: tempInfo.color, fontWeight: 'bold' }}
                  >
                    {tempInfo.name}
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={((tempLevel + 3) / 6) * 100}
                    sx={{
                      height: 10,
                      borderRadius: 5,
                      mt: 2,
                      '& .MuiLinearProgress-bar': { bgcolor: tempInfo.color },
                    }}
                  />
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Container>
  );

  //  INSIGHTS TAB COMPONENT
  const InsightsTab = () => (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h3" align="center" gutterBottom>
        AI Family Insights
      </Typography>

      <Grid container spacing={3}>
        {insights.map((insight, index) => (
          <Grid item xs={12} md={6} key={index}>
            <Card elevation={4}>
              <CardContent>
                <Typography
                  variant="h5"
                  gutterBottom
                  sx={{ color: 'primary.main' }}
                >
                  {insight.title}
                </Typography>
                <Typography variant="body1">{insight.description}</Typography>
                {insight.recommendations && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="h6" gutterBottom>
                      Recommendations:
                    </Typography>
                    {insight.recommendations.map((rec, i) => (
                      <Typography key={i} variant="body2" sx={{ ml: 2, mb: 1 }}>
                        {rec}
                      </Typography>
                    ))}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static" elevation={4}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Family Connection Platform
          </Typography>

          {/*  THEME CHOOSER */}
          <FormControl size="small" sx={{ mr: 2, minWidth: 120 }}>
            <Select
              value={currentTheme}
              onChange={(e) => changeTheme(e.target.value)}
              sx={{
                color: 'white',
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'rgba(255,255,255,0.3)',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'rgba(255,255,255,0.5)',
                },
                '& .MuiSvgIcon-root': { color: 'white' },
              }}
            >
              <MenuItem value="default"> Default</MenuItem>
              <MenuItem value="dark"> Dark Mode</MenuItem>
              <MenuItem value="calm"> Calm Blue</MenuItem>
              <MenuItem value="playful"> Playful Pink</MenuItem>
              <MenuItem value="nature"> Nature Green</MenuItem>
            </Select>
          </FormControl>

          {user && (
            <>
              <Chip
                avatar={
                  <Avatar sx={{ bgcolor: 'secondary.main' }}>
                    {user.username[0].toUpperCase()}
                  </Avatar>
                }
                label={user.username}
                sx={{ color: 'white', borderColor: 'white', mr: 1 }}
                variant="outlined"
              />
              {selectedFamilyProfile && (
                <Chip
                  icon={<FamilyRestroom />}
                  label={`${selectedFamilyProfile.family_name} (${selectedFamilyProfile.family_type.replace('_', ' ')})`}
                  sx={{ color: 'white', borderColor: 'white', mr: 1 }}
                  variant="outlined"
                  size="small"
                />
              )}
              <Button
                color="inherit"
                onClick={handleLogout}
                sx={{ color: 'white' }}
              >
                Logout
              </Button>
            </>
          )}
        </Toolbar>
      </AppBar>

      {!user ? (
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={currentTab}
            onChange={(e, newValue) => setCurrentTab(newValue)}
            centered
          >
            <Tab icon={<Login />} label="Login" />
            <Tab icon={<PersonAdd />} label="Register" />
          </Tabs>
          {currentTab === 0 && <LoginTab />}
          {currentTab === 1 && <RegisterTab />}
        </Box>
      ) : showFamilySetup ? (
        <FamilySetupTab />
      ) : (
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={currentTab}
            onChange={(e, newValue) => setCurrentTab(newValue)}
            centered
          >
            {currentTabs.map((tab) => (
              <Tab key={tab.id} icon={tab.icon} label={tab.label} />
            ))}
          </Tabs>
          {currentTab === 2 && <KidsZoneTab />}
          {currentTab === 3 && <HeatmapTab />}
          {currentTab === 4 && <InsightsTab />}
          {currentTab === 5 && <FamilySetupTab />}
          {currentTab === 6 &&
            selectedFamilyProfile?.family_type === 'coparenting' && (
              <CoparentingCalendarTab />
            )}
          {currentTab === 7 &&
            selectedFamilyProfile?.family_type === 'coparenting' && (
              <ExpenseSharingTab />
            )}
          {currentTab === 8 &&
            selectedFamilyProfile?.family_type === 'single_parent' && (
              <SupportNetworkTab />
            )}
          {currentTab === 9 &&
            selectedFamilyProfile?.family_type === 'single_parent' && (
              <RespiteCareTab />
            )}
          {currentTab === 10 &&
            (selectedFamilyProfile?.family_type === 'blended' ||
              selectedFamilyProfile?.family_type === 'extended') && (
              <FamilyTreeTab />
            )}
          {currentTab === 11 &&
            selectedFamilyProfile?.family_type === 'blended' && (
              <StepFamilyTab />
            )}
          {currentTab === 12 &&
            selectedFamilyProfile?.family_type === 'extended' && (
              <FamilyTreeTab />
            )}
          {currentTab === 13 &&
            selectedFamilyProfile?.family_type === 'extended' && (
              <TraditionsTab />
            )}
          {currentTab === 14 &&
            selectedFamilyProfile?.family_type === 'chosen_family' && (
              <ChosenFamilyTab />
            )}
          {currentTab === 15 &&
            (selectedFamilyProfile?.family_type === 'chosen_family' ||
              selectedFamilyProfile?.family_type === 'single_parent') && (
              <EmergencyContactsTab />
            )}
        </Box>
      )}
    </ThemeProvider>
  );
}

export default App;
