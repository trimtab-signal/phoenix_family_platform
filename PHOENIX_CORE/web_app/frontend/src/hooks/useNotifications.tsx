import { useEffect, useRef } from 'react';
import SoundPlayer from '../sound/SoundPlayer';
import { useAnnouncer } from '../AppWithProviders';

const NOTIF_CHANNEL = 'pf_notifications';
const LS_KEY = 'pf_last_notification_id';
//================================================================================
// 🔥 PHOENIX NOTIFICATION SAGA: Real-Time Family Delight Engine 🔥
//================================================================================
// Classic Willy Commandment: "Every notification must be felt, heard, and seen. If it doesn't delight, it doesn't ship."
//================================================================================
//        _   _   _   _   _   _   _   _   _   _   _   _   _   _   _   _   _
//       / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \
//      ( P | H | O | E | N | I | X |   | N | O | T | I | F | I | E | R )
//       \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/
//
// This is the notification hook that brings your family platform to life.
// It delivers real-time joy, sonic delight, and visual polish across every tab.
// Brutally honest: If you ever see a duplicate, a missed sound, or a stale toast,
// flag it and fix it. This code is the heartbeat of user delight.
//================================================================================

function getLastId() {
  try {
    return parseInt(localStorage.getItem(LS_KEY) || '0', 10) || 0;
  } catch {
    return 0;
  }
}
function setLastId(id: number) {
  try {
    localStorage.setItem(LS_KEY, String(id));
  } catch {}
}

export function useNotifications(
  setToast?: (n: { message: string; type?: string; soundName?: string }) => void
) {
  const lastId = useRef<number>(getLastId());
  const announcer = useAnnouncer();
  const backoff = useRef<number>(1000);
  const wsRef = useRef<WebSocket | null>(null);
  const bcRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    let mounted = true;
    let reconnectTimeout: any = null;
    // BroadcastChannel for cross-tab deduplication
    const bc = new BroadcastChannel(NOTIF_CHANNEL);
    bcRef.current = bc;
    bc.onmessage = (ev) => {
      const n = ev.data;
      if (!n || typeof n.id !== 'number') return;
      if (n.id > lastId.current) {
        lastId.current = n.id;
        setLastId(n.id);
        if (n.sound_name) SoundPlayer.play(n.sound_name);
        if (announcer) announcer.announce(n.message, 'status');
        if (setToast)
          setToast({
            message: n.message,
            type: n.type,
            soundName: n.sound_name,
          });
      }
    };

    function handleNotification(n: any) {
      if (!n || typeof n.id !== 'number') return;
      if (n.id > lastId.current) {
        lastId.current = n.id;
        setLastId(n.id);
        bc.postMessage(n);
        if (setToast)
          setToast({
            message: n.message,
            type: n.type,
            soundName: n.sound_name,
          });
      }
    }

    function connectWS() {
      if (!mounted) return;
      const ws = new WebSocket(
        `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws/notifications?lastId=${lastId.current}`
      );
      wsRef.current = ws;
      ws.onopen = () => {
        backoff.current = 1000;
      };
      ws.onmessage = (ev) => {
        try {
          const n = JSON.parse(ev.data);
          handleNotification(n);
        } catch {}
      };
      ws.onerror = () => {
        ws.close();
      };
      ws.onclose = () => {
        if (!mounted) return;
        reconnectTimeout = setTimeout(connectWS, backoff.current);
        backoff.current = Math.min(backoff.current * 2, 30000);
      };
    }

    connectWS();

    return () => {
      mounted = false;
      if (wsRef.current) wsRef.current.close();
      if (bcRef.current) bcRef.current.close();
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
    };
  }, [announcer]);
}
