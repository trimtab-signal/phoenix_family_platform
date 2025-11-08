import React from 'react';
import ReactDOM from 'react-dom/client';
import AppWithProviders from './AppWithProviders';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element not found');
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <AppWithProviders />
  </React.StrictMode>
);
