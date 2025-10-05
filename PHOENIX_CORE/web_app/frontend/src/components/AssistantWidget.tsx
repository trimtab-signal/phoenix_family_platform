import React, { useEffect, useState } from 'react';
import { getRecent, seedDaily } from '../api/assistant';
import { useAppStore } from '../store/appStore';
import { useTheme } from '@mui/material/styles';

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  // Hide the assistant toggle in production by default. It can be enabled
  // explicitly by setting REACT_APP_SHOW_ASSISTANT_TOGGLE=1 in env, or for
  // source-level E2E we allow a URL query param `?showAssistant=1` or
  // localStorage key `SHOW_ASSISTANT=1`. This keeps production builds
  // free of test-only DOM injection while still enabling deterministic
  // E2E flows when requested at runtime.
  let showFromQuery = false;
  let showFromStorage = false;
  try {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      showFromQuery = params.get('showAssistant') === '1';
      try {
        showFromStorage =
          window.localStorage?.getItem('SHOW_ASSISTANT') === '1';
      } catch (e) {
        showFromStorage = false;
      }
    }
  } catch (e) {
    // ignore environment where window is not available
  }
  const showToggle =
    process.env.REACT_APP_SHOW_ASSISTANT_TOGGLE === '1' ||
    process.env.NODE_ENV !== 'production' ||
    showFromQuery ||
    showFromStorage;
  // Defensive logging so E2E runs can show whether the widget attempted to render and why
  try {
    // eslint-disable-next-line no-console
    console.debug(
      '[AssistantWidget] showToggle=',
      showToggle,
      'NODE_ENV=',
      process.env.NODE_ENV,
      'fromQuery=',
      showFromQuery,
      'fromStorage=',
      showFromStorage
    );
  } catch (e) {}
  if (!showToggle) return null as any;
  const compact = useAppStore((state) => state.compact);
  const dense = useAppStore((state) => state.dense);
  const isDense = compact || dense;
  const theme = useTheme();
  const [aiHealth, setAiHealth] = useState<{
    available: boolean;
    reason: string;
  } | null>(null);

  useEffect(() => {
    // Fetch recent assistant messages
    async function _fetchRecent() {
      try {
        // log attempts to call assistant API
        // eslint-disable-next-line no-console
        console.debug('[AssistantWidget] calling getRecent()');
        const data = await getRecent();
        // eslint-disable-next-line no-console
        console.debug(
          '[AssistantWidget] getRecent() returned',
          Array.isArray(data) ? data.length : typeof data
        );
        setMessages(data || []);
      } catch (e) {
        // log errors so Playwright captures them
      const compact = useAppStore((state) => state.compact);
      const dense = useAppStore((state) => state.dense);
      const isDense = compact || dense;
      const theme = useTheme();
      const [aiHealth, setAiHealth] = useState<{
        available: boolean;
        reason: string;
      } | null>(null);

        try {
          console.error('[AssistantWidget] getRecent() failed', e);
        } catch (err) {}
      }
    }
    _fetchRecent();

    // fetch ai health status
    async function _fetchAiHealth() {
      try {
        const res = await fetch('/api/ai/health');
        const j = await res.json();
        setAiHealth(j || null);
      } catch (e) {
        try {
          console.error('[AssistantWidget] ai/health fetch failed', e);
        } catch (err) {}
      }
    }
    _fetchAiHealth();
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        right: compact ? 8 : 16,
        bottom: compact ? 8 : 16,
        zIndex: 1000,
      }}
    >
      <button
        data-testid="assistant-toggle"
        aria-label="assistant-toggle"
        onClick={() => setOpen(!open)}
        style={{
          width: compact ? 44 : 56,
          height: compact ? 44 : 56,
          borderRadius: compact ? 14 : 18,
          background: theme.palette.primary.main,
          color: theme.palette.primary.contrastText || 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          border: 'none',
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        }}
      >
        💬
      </button>
      {open && (
        <div
          style={{
            width: isDense ? 260 : 320,
            maxHeight: isDense ? 360 : 420,
            overflow: 'auto',
            background: theme.palette.background.paper,
            boxShadow: '0 6px 18px rgba(0,0,0,0.14)',
            marginTop: isDense ? 6 : 8,
            borderRadius: isDense ? 8 : 10,
            padding: isDense ? 8 : 10,
            color: theme.palette.text.primary,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <strong style={{ fontSize: compact ? 13 : undefined }}>
              Assistant
            </strong>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {aiHealth && (
                <div
                  style={{
                    fontSize: 12,
                    color: aiHealth.available ? '#059669' : '#b91c1c',
                  }}
                  aria-live="polite"
                >
                  {aiHealth.available ? 'AI Ready' : 'AI Offline'}
                </div>
              )}
              <button
                onClick={() =>
                  seedDaily().then(() =>
                    getRecent().then((d) => setMessages(d || []))
                  )
                }
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: theme.palette.primary.main,
                  cursor: 'pointer',
                }}
              >
                Seed
              </button>
            </div>
          </div>
          <div style={{ marginTop: 8 }}>
            {messages.length === 0 && (
              <div style={{ color: theme.palette.text.secondary }}>
                No messages
              </div>
            )}
            {messages.map((m: any, i: number) => (
              <div
                key={i}
                style={{
                  padding: isDense ? 6 : 8,
                  borderBottom: `1px solid ${theme.palette.mode === 'light' ? '#eee' : '#2a2a2a'}`,
                }}
              >
                <div
                  style={{
                    fontSize: isDense ? 12 : 13,
                    color: theme.palette.text.primary,
                  }}
                >
                  {m.notes || m.text || m.message}
                </div>
                <div
                  style={{
                    fontSize: isDense ? 10 : 11,
                    color: theme.palette.text.secondary,
                  }}
                >
                  {m.created_at || m.createdAt || ''}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
