import React, { useState } from 'react';
import {
  Container,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Tab,
  Tabs,
  Chip,
  Grid,
  Paper,
  IconButton,
} from '@mui/material';
import {
  Login,
  PersonAdd,
  AdminPanelSettings,
  ChildCare,
  Person,
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';
import axios from 'axios';

interface AuthComponentProps {
  onLogin: (user: any) => void;
}

const API_BASE = 'http://localhost:8000/api';

export const AuthComponent: React.FC<AuthComponentProps> = ({ onLogin }) => {
  console.log('SimpleAuthComponent rendered');
  const [isLoading, setIsLoading] = useState(false);
  const [currentTab, setCurrentTab] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerUsername, setRegisterUsername] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');

  // Demo user accounts
  const demoUsers = [
    {
      id: 'parent1',
      username: 'Sarah (Mom)',
      role: 'parent',
      iconType: 'parent',
      description: 'Family organizer and emotional support',
    },
    {
      id: 'parent2',
      username: 'Mike (Dad)',
      role: 'parent',
      iconType: 'parent',
      description: 'Tech lead and family activities coordinator',
    },
    {
      id: 'child1',
      username: 'Emma (12)',
      role: 'child',
      iconType: 'child',
      description: 'Creative artist and homework helper',
    },
    {
      id: 'child2',
      username: 'Alex (8)',
      role: 'child',
      iconType: 'child',
      description: 'Little explorer and game enthusiast',
    },
  ];

  const renderUserIcon = (iconType: string) => {
    switch (iconType) {
      case 'parent':
        return <Person />;
      case 'child':
        return <ChildCare />;
      case 'admin':
        return <AdminPanelSettings />;
      default:
        return <Person />;
    }
  };

  const handleDemoLogin = (user: any) => {
    setIsLoading(true);

    setTimeout(() => {
      onLogin({
        id: user.id,
        username: user.username,
        email: `${user.username.toLowerCase().replace(/\s+/g, '')}@family.com`,
        role: user.role,
        family_id: 1,
        isAuthenticated: true,
        isDemoUser: true,
        preferences: {},
      });
      setIsLoading(false);
    }, 1000);
  };

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(`${API_BASE}/login`, {
        username: loginUsername,
        password: loginPassword,
      });
      if (response.data.success) {
        onLogin(response.data.user);
      } else {
        alert('Login failed: ' + response.data.message);
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(`${API_BASE}/register`, {
        username: registerUsername,
        email: registerEmail,
        password: registerPassword,
      });
      if (response.data.success) {
        onLogin(response.data.user);
      } else {
        alert('Registration failed: ' + response.data.message);
      }
    } catch (error) {
      console.error('Registration error:', error);
      alert('Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const LoginForm = () => (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper
        elevation={2}
        sx={{
          p: 3,
          mb: 4,
          background:
            'linear-gradient(135deg, rgba(25,118,210,0.1) 0%, rgba(156,39,176,0.1) 100%)',
        }}
      >
        <Typography
          variant="h5"
          align="center"
          gutterBottom
          sx={{ color: 'primary.main', fontWeight: 600 }}
        >
          🚀 Quick Demo Access
        </Typography>
        <Typography
          variant="body2"
          align="center"
          sx={{ mb: 3, color: 'text.secondary' }}
        >
          Click any family member below to instantly experience the platform
        </Typography>

        <Grid container spacing={2} justifyContent="center">
          {demoUsers.map((user) => (
            <Grid item xs={6} sm={3} key={user.id}>
              <Card
                sx={{
                  background: 'rgba(255,255,255,0.1)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.2)',
                    transform: 'translateY(-2px)',
                  },
                }}
                onClick={() => handleDemoLogin(user)}
              >
                <CardContent sx={{ textAlign: 'center', color: 'white', p: 2 }}>
                  <Box sx={{ fontSize: 40, mb: 1 }}>
                    {renderUserIcon(user.iconType)}
                  </Box>
                  <Typography
                    variant="h6"
                    sx={{ fontSize: '1rem', fontWeight: 600 }}
                  >
                    {user.username}
                  </Typography>
                  <Chip
                    label={user.role.toUpperCase()}
                    size="small"
                    sx={{
                      mt: 1,
                      bgcolor: 'rgba(255,255,255,0.3)',
                      color: 'white',
                      fontSize: '0.7rem',
                    }}
                  />
                  <Typography
                    variant="caption"
                    display="block"
                    sx={{ mt: 1, opacity: 0.8 }}
                  >
                    {user.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      <Card elevation={4}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" align="center" gutterBottom>
            🔐 Traditional Login
          </Typography>
          <TextField
            fullWidth
            label="Username"
            variant="outlined"
            margin="normal"
            value={loginUsername}
            onChange={(e) => setLoginUsername(e.target.value)}
          />
          <Box sx={{ position: 'relative' }}>
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              variant="outlined"
              margin="normal"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
            />
            <IconButton
              sx={{
                position: 'absolute',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
              }}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          </Box>
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleLogin}
            disabled={isLoading}
            sx={{ mt: 3 }}
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </Button>
        </CardContent>
      </Card>
    </Container>
  );

  const RegisterForm = () => (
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
            value={registerUsername}
            onChange={(e) => setRegisterUsername(e.target.value)}
          />
          <TextField
            fullWidth
            label="Email"
            type="email"
            variant="outlined"
            margin="normal"
            value={registerEmail}
            onChange={(e) => setRegisterEmail(e.target.value)}
          />
          <TextField
            fullWidth
            label="Password"
            type="password"
            variant="outlined"
            margin="normal"
            value={registerPassword}
            onChange={(e) => setRegisterPassword(e.target.value)}
          />
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleRegister}
            disabled={isLoading}
            sx={{ mt: 3 }}
          >
            {isLoading ? 'Creating Account...' : 'Join Family'}
          </Button>
        </CardContent>
      </Card>
    </Container>
  );

  return (
    <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
      <Tabs
        value={currentTab}
        onChange={(e, newValue) => setCurrentTab(newValue)}
        centered
        sx={{
          '& .MuiTab-root': {
            fontSize: '1.1rem',
            fontWeight: 600,
            textTransform: 'none',
          },
        }}
      >
        <Tab icon={<Login />} label="Login" />
        <Tab icon={<PersonAdd />} label="Register" />
      </Tabs>
      {currentTab === 0 && <LoginForm />}
      {currentTab === 1 && <RegisterForm />}
    </Box>
  );
};

export default AuthComponent;
