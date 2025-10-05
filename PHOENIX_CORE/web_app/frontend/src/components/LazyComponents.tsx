import { lazy } from 'react';
import React from 'react';

// Lazy load heavy components for better performance
export const LazyMainContent = lazy(() =>
  import('./MainContent').then((module) => ({ default: module.MainContent }))
);

export const LazyEnhancedMainContent = lazy(() =>
  import('./EnhancedMainContent').then((module) => ({
    default: module.default,
  }))
);

export const LazyAuthComponent = lazy(() =>
  import('./SimpleAuthComponent').then((module) => ({
    default: module.default,
  }))
);

// Future placeholder components for planned features
const PlaceholderComponent: React.FC<{ title: string }> = ({ title }) => (
  <div style={{ padding: '20px', textAlign: 'center', color: '#888' }}>
    {title} - Coming Soon
  </div>
);

export const LazyDashboard = lazy(() =>
  Promise.resolve({ default: () => <PlaceholderComponent title="Dashboard" /> })
);

export const LazyAnalytics = lazy(() =>
  Promise.resolve({ default: () => <PlaceholderComponent title="Analytics" /> })
);

export const LazySettings = lazy(() =>
  Promise.resolve({ default: () => <PlaceholderComponent title="Settings" /> })
);

export const LazyProfile = lazy(() =>
  Promise.resolve({ default: () => <PlaceholderComponent title="Profile" /> })
);
