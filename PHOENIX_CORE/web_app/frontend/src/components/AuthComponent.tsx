import React, { useState, useCallback, memo } from 'react';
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
  Alert,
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
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const API_BASE = 'http://localhost:8000/api';

// Separate memoized register form to prevent cursor issues
const MemoizedRegisterForm = memo(
  ({
    registerForm,
    onRegisterChange,
    onSubmit,
    isLoading,
    errors,
  }: {
    registerForm: { username: string; email: string; password: string };
    onRegisterChange: (field: string, value: string) => void;
    onSubmit: () => void;
    isLoading: boolean;
    errors: {
      username?: string;
      email?: string;
      password?: string;
      general?: string;
    };
  }) => (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Card elevation={4}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" align="center" gutterBottom>
            <Box component="span" sx={{ mr: 1 }}>
              👨‍👩‍👧‍👦
            </Box>
            Join Family
          </Typography>
          <TextField
            fullWidth
            label="Username"
            variant="outlined"
            margin="normal"
            value={registerForm.username}
            onChange={(e) => onRegisterChange('username', e.target.value)}
            id="register-username"
            key="register-username"
            error={!!errors.username}
            helperText={errors.username}
            aria-describedby={
              errors.username ? 'register-username-error' : undefined
            }
            aria-invalid={!!errors.username}
          />
          <TextField
            fullWidth
            label="Email"
            type="email"
            variant="outlined"
            margin="normal"
            value={registerForm.email}
            onChange={(e) => onRegisterChange('email', e.target.value)}
            id="register-email"
            key="register-email"
            error={!!errors.email}
            helperText={errors.email}
            aria-describedby={errors.email ? 'register-email-error' : undefined}
            aria-invalid={!!errors.email}
          />
          <TextField
            fullWidth
            label="Password"
            type="password"
            variant="outlined"
            margin="normal"
            value={registerForm.password}
            onChange={(e) => onRegisterChange('password', e.target.value)}
            id="register-password"
            key="register-password"
            error={!!errors.password}
            helperText={errors.password}
            aria-describedby={
              errors.password ? 'register-password-error' : undefined
            }
            aria-invalid={!!errors.password}
          />
          {errors.general && (
            <Alert
              severity="error"
              sx={{ mt: 2 }}
              role="alert"
              id="register-general-error"
            >
              {errors.general}
            </Alert>
          )}
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={onSubmit}
            disabled={isLoading}
            sx={{ mt: 3 }}
          >
            {isLoading ? 'Creating Account...' : 'Join Family'}
          </Button>
        </CardContent>
      </Card>
    </Container>
  ),
  (prevProps, nextProps) => {
    // Custom comparison function to prevent unnecessary re-renders
    return (
      prevProps.registerForm.username === nextProps.registerForm.username &&
      prevProps.registerForm.email === nextProps.registerForm.email &&
      prevProps.registerForm.password === nextProps.registerForm.password &&
      prevProps.isLoading === nextProps.isLoading &&
      JSON.stringify(prevProps.errors) === JSON.stringify(nextProps.errors)
    );
  }
);

export const AuthComponent: React.FC<AuthComponentProps> = ({
  onLogin,
  isLoading,
  setIsLoading,
}) => {
  const [currentTab, setCurrentTab] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    username: '',
    email: '',
    password: '',
  });
  const [loginErrors, setLoginErrors] = useState<{
    username?: string;
    password?: string;
    general?: string;
  }>({});
  const [registerErrors, setRegisterErrors] = useState<{
    username?: string;
    email?: string;
    password?: string;
    general?: string;
  }>({});

  // Stable handlers to prevent cursor reset
  const handleRegisterFieldChange = useCallback(
    (field: string, value: string) => {
      setRegisterForm((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleLoginChange = useCallback(
    (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setLoginForm((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  // Demo user accounts
  const demoUsers = [
    {
      id: 'parent1',
      username: 'Sarah (Mom)',
      email: 'sarah@family.com',
      role: 'parent',
      description: 'Family organizer & scheduler',
      iconType: 'parent',
    },
    {
      id: 'parent2',
      username: 'Mike (Dad)',
      email: 'mike@family.com',
      role: 'parent',
      description: 'Tech support & expenses',
      iconType: 'dad',
    },
    {
      id: 'teen',
      username: 'Alex (Teen)',
      email: 'alex@family.com',
      role: 'teen',
      description: 'High school student',
      iconType: 'teen',
    },
    {
      id: 'child',
      username: 'Emma (Child)',
      email: 'emma@family.com',
      role: 'child',
      description: 'Elementary student',
      iconType: 'child',
    },
  ];

  const renderUserIcon = (iconType: string) => {
    switch (iconType) {
      case 'dad':
        return <AdminPanelSettings />;
      case 'child':
        return <ChildCare />;
      default:
        return <Person />;
    }
  };

  const handleDemoLogin = async (demoUser: any) => {
    setIsLoading(true);

    setTimeout(() => {
      onLogin({
        id: demoUser.id,
        username: demoUser.username,
        email: demoUser.email,
        role: demoUser.role,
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
    setLoginErrors({});
    try {
      const response = await axios.post(`${API_BASE}/login`, loginForm);
      if (response.data.success) {
        onLogin(response.data.user);
      } else {
        setLoginErrors({ general: response.data.message || 'Login failed' });
      }
    } catch (error) {
      console.error('Login error:', error);
      setLoginErrors({ general: 'Login failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    setIsLoading(true);
    setRegisterErrors({});
    try {
      const response = await axios.post(`${API_BASE}/register`, registerForm);
      if (response.data.success) {
        onLogin(response.data.user);
      } else {
        setRegisterErrors({
          general: response.data.message || 'Registration failed',
        });
      }
    } catch (error) {
      console.error('Registration error:', error);
      setRegisterErrors({ general: 'Registration failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const LoginForm = () => (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper
        elevation={6}
        sx={{
          p: 3,
          mb: 3,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
        }}
      >
        <Typography
          variant="h4"
          align="center"
          gutterBottom
          sx={{ fontWeight: 700 }}
        >
          🎪 Family Demo Login
        </Typography>
        <Typography variant="body1" align="center" sx={{ mb: 3, opacity: 0.9 }}>
          Click any family member below for instant access!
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
            value={loginForm.username}
            onChange={handleLoginChange('username')}
            id="login-username"
            error={!!loginErrors.username}
            helperText={loginErrors.username}
            aria-describedby={
              loginErrors.username ? 'login-username-error' : undefined
            }
            aria-invalid={!!loginErrors.username}
          />
          <Box sx={{ position: 'relative' }}>
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              variant="outlined"
              margin="normal"
              value={loginForm.password}
              onChange={handleLoginChange('password')}
              id="login-password"
              error={!!loginErrors.password}
              helperText={loginErrors.password}
              aria-describedby={
                loginErrors.password ? 'login-password-error' : undefined
              }
              aria-invalid={!!loginErrors.password}
            />
            <IconButton
              sx={{
                position: 'absolute',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
              }}
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          </Box>
          {loginErrors.general && (
            <Alert
              severity="error"
              sx={{ mt: 2 }}
              role="alert"
              id="login-general-error"
            >
              {loginErrors.general}
            </Alert>
          )}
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
    <MemoizedRegisterForm
      registerForm={registerForm}
      onRegisterChange={handleRegisterFieldChange}
      onSubmit={handleRegister}
      isLoading={isLoading}
      errors={registerErrors}
    />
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
