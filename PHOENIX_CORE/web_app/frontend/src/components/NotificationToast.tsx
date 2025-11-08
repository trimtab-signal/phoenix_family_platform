//================================================================================
// 🔔 PHOENIX NOTIFICATION TOAST: UX Delight Supreme 🔔
//================================================================================
// Classic Willy Commandment: "Every toast must be seen, felt, and instantly understood."
//================================================================================
//        _   _   _   _   _   _   _   _   _   _   _   _   _   _   _   _   _
//       / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \ / \
//      ( N | O | T | I | F | I | C | A | T | I | O | N |   | T | O | A | S | T )
//       \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/ \_/
//
// This is the toast that brings notifications to life. If you ever see a toast
// that lingers too long, fails to dismiss, or isn't visually delightful, fix it.
//================================================================================
import React, { useEffect, useState } from 'react';
import './NotificationToast.css';

interface NotificationToastProps {
  message: string;
  type?: string;
  soundName?: string;
  onClose?: () => void;
}

//================================================================================
// 🛡️ NotificationToast: The UX Messenger
//================================================================================
const NotificationToast: React.FC<NotificationToastProps> = ({
  message,
  type,
  soundName,
  onClose,
}) => {
  // BRUTALLY HONEST COMMENT: If toast ever fails to auto-dismiss, check timer logic and state cleanup.
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      setVisible(false);
      if (onClose) onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [visible, onClose]);

  if (!visible) return null;
  return (
    <div
      className={`notification-toast notification-${type || 'info'}`}
      role="status"
      aria-live="polite"
    >
      <span className="notification-icon">🔔</span>
      <span className="notification-message">{message}</span>
      <button
        className="notification-close"
        onClick={() => {
          setVisible(false);
          if (onClose) onClose();
        }}
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  );
};

//================================================================================
// 💎 Classic Willy Review: Areas for Further Perfection
//================================================================================
// - Add custom icons, animated transitions, or sound feedback for each toast type.
// - Ensure keyboard accessibility and ARIA compliance for all toast actions.
//================================================================================

export default NotificationToast;
