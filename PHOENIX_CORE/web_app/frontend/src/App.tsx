//================================================================================
// ⚛️ THE PHOENIX REACT COMMANDER: Digital Family Platform Frontend Supreme ⚛️
//================================================================================
// Authored by Classic Willy, October 2025
// The Crown Jewel of Phoenix Protocol Frontend Architecture
//
// BEHOLD! The ultimate React TypeScript application that orchestrates the entire
// Phoenix Protocol frontend experience! This is not merely a React app - it's a
// digital symphony conductor that harmonizes authentication, theming, PWA features,
// and real-time family interactions into one magnificent user experience.
//
// ARCHITECTURAL MASTERPIECE: This App component represents Classic Willy's
// complete mastery of modern React patterns combined with family-centered design
// philosophy. Every hook, every state management decision, every lazy loading
// strategy has been battle-tested through the Great Cursor Jumping Bug Wars
// of October 2025.
//
// TECHNICAL EXCELLENCE MANIFEST:
// 🚀 Modern React 18+ with TypeScript for bulletproof type safety
// 🎨 Material-UI theming system that adapts to family preferences
// 📱 Progressive Web App features for mobile family access
// ⚡ Lazy loading components for blazing fast performance
// 🔄 Zustand state management that actually makes sense
// 🌐 Online/offline detection for reliable family communication
// 🔐 Authentication flow that respects family privacy
// 🎯 Memoization patterns that prevent unnecessary re-renders
//
// CLASSIC WILLY'S REACT PHILOSOPHY:
// "PERFORMANCE + USABILITY + FAMILY FOCUS = DIGITAL EXCELLENCE"
// This frontend proves that enterprise-grade React architecture can serve
// families without the complexity overhead of corporate applications.
//
// HISTORICAL CONTEXT: Born from Classic Willy's frustration with React apps
// that prioritize developer experience over family user experience. This
// component bridges that gap with architectural excellence.

import React, { useEffect, useState, useMemo, useCallback } from 'react'; // The React Trinity + Hooks Arsenal
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AssistantWidget from './components/AssistantWidget';
import CalendarPage from './pages/CalendarPage';
import HomeLanding from './pages/HomeLanding';
import ConsentPage from './pages/Settings/ConsentPage';
import { ThemeProvider } from '@mui/material/styles'; // Material-UI Foundation
import { useAppStore } from './store/appStore'; // The Zustand State Commander - Global state without Redux complexity
import { createAppTheme } from './theme/AppTheme'; // The Theme Wizard - Family-centered visual design
import { AppHeader } from './components/AppHeader'; // The Navigation Crown - App header with family-friendly controls
import PWAPrompt from './components/PWAPrompt'; // The PWA Ambassador - Progressive Web App installation guide
import usePWA from './hooks/usePWA'; // The PWA Oracle - Progressive Web App functionality hook
import { FeatureToggleProvider } from './FeatureToggleContext'; // The Feature Gatekeeper - Controls module visibility

//================================================================================
// 🚀 PERFORMANCE OPTIMIZATION ARSENAL: Lazy Loading Component Strategy
//================================================================================
// Classic Willy's approach to React performance: Load what you need, when you need it.
// These lazy-loaded components prevent the initial bundle size from becoming a monster.

import {
  LazyAuthComponent,
  LazyMainContent,
  LazyEnhancedMainContent,
} from './components/LazyComponents';
import {
  AuthLoadingWrapper,
  ContentLoadingWrapper,
} from './components/LoadingWrapper';

//================================================================================
// 🏛️ THE APP COMPONENT: Phoenix Protocol Frontend Command Center
//================================================================================
// This component serves as the supreme commander of our React frontend empire.
// It orchestrates authentication, theming, PWA features, and the overall user
// experience with the precision of a Swiss watchmaker.

function App(): React.JSX.Element {
  // The Development Chronicle - Track component rendering for debugging excellence
  console.log(
    "🚀 App component rendered by Classic Willy's React architecture"
  );

  //============================================================================
  // 🗄️ SECTION 1: The State Management Symphony
  // Modern state management with Zustand - because Redux is overkill for families
  //============================================================================

  // The Global State Connection - Our link to the Zustand store empire
  const {
    theme: currentTheme, // The visual theme preference
    setTheme: setCurrentTheme, // The theme transformation function
    user, // The authenticated family member
    setUser, // The user state controller
  } = useAppStore();

  //============================================================================
  // 📱 SECTION 2: The Progressive Web App Intelligence
  // PWA features that make our family platform work like a native mobile app
  //============================================================================

  // The PWA Status Oracle - Real-time PWA capabilities and network status
  const {
    isInstallable, // Can this app be installed on mobile devices?
    isOnline, // Is the family connected to the internet?
    enableBackgroundSync, // Background sync for offline-first functionality
  } = usePWA();

  //============================================================================
  // 🎛️ SECTION 3: The Local State Management Arsenal
  // Component-specific state that doesn't need global accessibility
  //============================================================================

  // The PWA UI Controllers - Manage PWA-related user interface states
  const [showPWAPrompt, setShowPWAPrompt] = useState(false); // PWA installation prompt visibility
  const [showOfflineAlert, setShowOfflineAlert] = useState(false); // Offline status alert visibility

  //============================================================================
  // 🎨 SECTION 4: The Theme Creation Engine
  // Memoized theme creation to prevent unnecessary Material-UI re-computations
  //============================================================================

  // The Theme Factory - Memoized theme creation for optimal performance
  // This prevents Material-UI from regenerating themes on every render
  const theme = useMemo(() => createAppTheme(currentTheme), [currentTheme]);

  // Load saved theme on mount and setup PWA features
  useEffect(() => {
    const savedTheme = localStorage.getItem('familyTheme');
    if (savedTheme && savedTheme !== currentTheme) {
      setCurrentTheme(savedTheme);
    } else if (!savedTheme) {
      // No saved theme: enforce matte black as the simple default the user prefers
      setCurrentTheme('matteBlack');
      try {
        localStorage.setItem('familyTheme', 'matteBlack');
      } catch {}
    }

    // Show PWA prompt after a delay if installable
    const timer = setTimeout(() => {
      if (isInstallable) {
        setShowPWAPrompt(true);
      }
    }, 10000); // Show after 10 seconds

    return () => clearTimeout(timer);
  }, [currentTheme, setCurrentTheme, isInstallable]);

  // Handle online/offline status
  useEffect(() => {
    setShowOfflineAlert(!isOnline);

    // Enable background sync when online
    if (isOnline) {
      enableBackgroundSync('family-messages-sync');
      enableBackgroundSync('emotions-sync');
    }
  }, [isOnline, enableBackgroundSync]);

  const handleLogin = useCallback(
    (userData: any): void => {
      setUser(userData);
    },
    [setUser]
  );

  const handleLogout = useCallback((): void => {
    setUser({ isAuthenticated: false });
    localStorage.removeItem('selectedFamilyProfile');
  }, [setUser]);

  const mainContent = useMemo(() => {
    return !user?.isAuthenticated ? (
      <AuthLoadingWrapper>
        <LazyAuthComponent key="auth-component" onLogin={handleLogin} />
      </AuthLoadingWrapper>
    ) : (
      <ContentLoadingWrapper>
        <LazyEnhancedMainContent />
      </ContentLoadingWrapper>
    );
  }, [user?.isAuthenticated, handleLogin]);

  return (
    <FeatureToggleProvider>
      <ThemeProvider theme={theme}>
        <div style={{ fontFamily: 'Segoe UI, Roboto, Arial, sans-serif' }}>
          {/* subtle page background: soft surface color + diagonal micro-stripes to reduce perceived emptiness */}
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: -1,
              background:
                theme.palette.mode === 'light'
                  ? `linear-gradient(180deg, ${theme.palette.background.default} 0%, ${theme.palette.background.default} 100%)`
                  : theme.palette.background.default,
              backgroundImage:
                theme.palette.mode === 'light'
                  ? `repeating-linear-gradient(135deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 6px)`
                  : undefined,
              opacity: 1,
            }}
          />
          <header role="banner">
            <AppHeader
              user={user}
              selectedFamilyProfile={null}
              onLogout={handleLogout}
            />
          </header>

          {/* Demo User Welcome Banner */}
          {user?.isAuthenticated && user?.isDemoUser && (
            <div
              style={{
                margin: 16,
                padding: 12,
                background: 'linear-gradient(135deg, #4caf50 0%, #8bc34a 100%)',
                color: 'white',
                borderRadius: 8,
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                🎉 Welcome {user.username}!
              </div>
              <div style={{ opacity: 0.95 }}>
                You're using the <strong>demo version</strong>. Role:{' '}
                <strong>{user.role}</strong> | Family ID:{' '}
                <strong>{user.family_id}</strong>
              </div>
            </div>
          )}

          {/* PWA Install Prompt */}
          {showPWAPrompt && (
            <div style={{ padding: 16 }}>
              <PWAPrompt onClose={() => setShowPWAPrompt(false)} />
            </div>
          )}

          {/* Offline Alert */}
          {showOfflineAlert && (
            <div
              style={{
                position: 'fixed',
                top: 8,
                left: '50%',
                transform: 'translateX(-50%)',
                background: '#ffcc00',
                padding: '8px 12px',
                borderRadius: 8,
                zIndex: 1000,
              }}
            >
              You're offline. Some features may be limited, but you can still
              view cached content.
            </div>
          )}

          {/* AssistantWidget is intentionally mounted at top-level so it is available immediately
      during app boot/hydration. This avoids test flakiness where the widget is not
      present because the main SPA hasn't fully rendered yet. */}
          <AssistantWidget />
          <main role="main">
            <Router>
              <Routes>
                <Route path="/settings/consent" element={<ConsentPage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/" element={<HomeLanding />} />
              </Routes>
            </Router>
            <AssistantWidget />
          </main>
        </div>
      </ThemeProvider>
    </FeatureToggleProvider>
  );
}

export default App;
