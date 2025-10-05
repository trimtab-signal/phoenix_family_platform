//================================================================================
// 🌟 PHOENIX PROVIDERS: The Family UX Conductor Supreme 🌟
//================================================================================
// Classic Willy Commandment: "Every provider must empower, every context must enlighten, every app must delight."
//================================================================================
//        _   _   _   _   _   _   _   _   _   _   _   _   _   _   _   _   _
//       / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \
//      ( P | H | O | E | N | I | X |   | P | R | O | V | I | D | E | R | S )
//       \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/
//
// This is the root of all frontend delight. It wires sound, notifications,
// ARIA live, and the unlock ritual. If you ever see a glitch, a missed toast,
// or a broken context, flag it and fix it. This is the conductor of user joy.
//================================================================================
import React, { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import { useSoundInit } from './sound/useSound';
import { useNotifications } from './hooks/useNotifications';
import NotificationToast from './components/NotificationToast';

// ARIA Live Announcer Context and Component
//================================================================================
// 🎤 Announcer Context: The ARIA Live Oracle
//================================================================================
interface AnnouncerContextType {
  announce: (message: string, type?: 'status' | 'alert') => void;
}

const AnnouncerContext = React.createContext<AnnouncerContextType | undefined>(
  undefined
);

const AriaLiveAnnouncer: React.FC<{
  onToast: (
    t: { message: string; type?: string; soundName?: string } | null
  ) => void;
}> = ({ onToast }) => {
  // BRUTALLY HONEST COMMENT: If ARIA live ever fails, check role and aria-live attributes.
  const [message, setMessage] = React.useState<{
    text: string;
    type: 'status' | 'alert';
  } | null>(null);
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const announce = (text: string, type: 'status' | 'alert' = 'status') => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setMessage({ text, type });
    timeoutRef.current = setTimeout(() => {
      setMessage(null);
    }, 5000); // Clear message after 5 seconds
  };

  const contextValue = React.useMemo(() => ({ announce }), []);

  // Wire notifications after announcer/provider exists by using a child component
  // BRUTALLY HONEST COMMENT: Calling hooks conditionally or before providers can break React rules — so we wrap useNotifications
  // in a dedicated component that is mounted inside the AnnouncerContext.Provider to ensure useAnnouncer() finds the provider.
  const NotificationsInitializer: React.FC = () => {
    try {
      // useNotifications expects a setter to show toast UI; call it here where the provider is available
      // @ts-ignore-next-line
      useNotifications(onToast);
    } catch (e) {
      // Do not crash the app if notifications fail; log for diagnostics.
      // eslint-disable-next-line no-console
      console.error(
        'Failed to initialize notifications inside NotificationsInitializer',
        e
      );
    }
    return null;
  };

  return (
    <AnnouncerContext.Provider value={contextValue}>
      <div
        aria-live={message?.type === 'alert' ? 'assertive' : 'polite'}
        role={message?.type}
        className="visually-hidden-announcer"
        style={{
          border: 0,
          clip: 'rect(0 0 0 0)',
          height: '1px',
          margin: '-1px',
          overflow: 'hidden',
          padding: 0,
          position: 'absolute',
          width: '1px',
          whiteSpace: 'nowrap',
          wordWrap: 'normal',
        }}
      >
        {message?.text}
      </div>
      <NotificationsInitializer />
      <App />
    </AnnouncerContext.Provider>
  );
};

//================================================================================
// 🧩 useAnnouncer: The Context Summoner
//================================================================================
export const useAnnouncer = () => {
  const context = React.useContext(AnnouncerContext);
  if (context === undefined) {
    throw new Error(
      'useAnnouncer must be used within an AriaLiveAnnouncerProvider'
    );
  }
  return context;
};

//================================================================================
// 🗄️ Query Client: The Data Oracle
//================================================================================
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

//================================================================================
// 🚀 AppWithProviders: The Root of All Delight
//================================================================================
function AppWithProviders() {
  // BRUTALLY HONEST COMMENT: If sound ever fails, check asset preloading and unlock modal logic.
  useSoundInit();
  // Non-blocking sound unlock: do not show a blocking modal. If the browser requires
  // a user gesture to unlock audio, we'll attempt a silent unlock on init and fall
  // back gracefully. This keeps the UI popup-free.
  useEffect(() => {
    try {
      // attempt a soft unlock without showing UI
      const sp = require('./sound/SoundPlayer').default;
      if (sp && typeof sp.unlock === 'function') {
        sp.unlock().catch(() => {});
      }
    } catch (e) {
      // ignore failures
    }
  }, []);

  // Notification toast state
  const [toast, setToast] = React.useState<{
    message: string;
    type?: string;
    soundName?: string;
  } | null>(null);
  const [serverConfig, setServerConfig] = React.useState<{
    block_uploads_for_kids?: string;
  } | null>(null);

  React.useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/config');
        const j = await res.json();
        setServerConfig(j || null);
      } catch (e) {
        // ignore
      }
    })();
  }, []);

  // Pass setToast down into the announcer so useNotifications runs inside the provider

  return (
    <QueryClientProvider client={queryClient}>
      <AriaLiveAnnouncer onToast={setToast} />
      {serverConfig?.block_uploads_for_kids === '1' && (
        <div
          style={{
            width: '100%',
            background: '#fff4e5',
            color: '#92400e',
            padding: '8px 12px',
            textAlign: 'center',
            fontWeight: 600,
          }}
        >
          Demo mode: uploads are disabled for kid-safe demos. Parental actions
          are required to enable uploads.
        </div>
      )}
      {toast && (
        <NotificationToast
          message={toast.message}
          type={toast.type}
          soundName={toast.soundName}
          onClose={() => setToast(null)}
        />
      )}
    </QueryClientProvider>
  );
}

//================================================================================
// 💎 Classic Willy Review: Areas for Further Perfection
//================================================================================
// - If you want even more delight, add theme switching, animated transitions, or multi-modal feedback.
// - For accessibility, ensure all interactive elements are keyboard and screen-reader friendly.
// - For performance, profile context updates and toast rendering.
//================================================================================
export default AppWithProviders;
