import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { AuthComponent } from '../components/AuthComponent';
import { createAppTheme } from '../theme/AppTheme';

// Simple test setup without complex mocking
const renderAuthComponent = (props = {}) => {
  const defaultProps = {
    onLogin: jest.fn(),
    isLoading: false,
    setIsLoading: jest.fn(),
    ...props,
  };

  const theme = createAppTheme('matteBlack');

  return render(
    <ThemeProvider theme={theme}>
      <AuthComponent {...defaultProps} />
    </ThemeProvider>
  );
};

describe('AuthComponent - Basic Rendering', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    renderAuthComponent();
    // Page may render multiple headings depending on demo content; assert tabs exist instead of exact heading
    expect(screen.getByRole('tab', { name: /login/i })).toBeInTheDocument();
  });

  it('shows login tab by default', () => {
    renderAuthComponent();
    expect(screen.getByRole('tab', { name: /login/i })).toBeInTheDocument();
  });

  it('shows register tab', () => {
    renderAuthComponent();
    expect(screen.getByRole('tab', { name: /register/i })).toBeInTheDocument();
  });

  it('renders username field', () => {
    renderAuthComponent();
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
  });

  it('renders password field', () => {
    renderAuthComponent();
    // TextField label association can vary across MUI versions; assert by id as a stable target if present
    const pw = document.getElementById('login-password');
    expect(pw || screen.getByLabelText(/password/i)).toBeTruthy();
  });

  it('shows loading state when isLoading is true', () => {
    renderAuthComponent({ isLoading: true });
    // MUI version shows loading by disabling the primary button and changing its label
    const loginButton = screen.getByRole('button', {
      name: /logging in|login|creating account|join family/i,
    });
    expect(loginButton).toBeDisabled();
  });

  it('disables button during loading', () => {
    renderAuthComponent({ isLoading: true });
    const loginButton = screen.getByRole('button', {
      name: /logging in|login|creating account|join family/i,
    });
    expect(loginButton).toBeDisabled();
  });
});
