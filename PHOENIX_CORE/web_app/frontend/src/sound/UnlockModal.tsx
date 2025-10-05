import React from 'react';
import SoundPlayer from './SoundPlayer';

export const UnlockModal: React.FC<{ onClose?: () => void }> = ({
  onClose,
}) => {
  const handleClick = () => {
    SoundPlayer.unlock();
    if (onClose) onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.5)',
        zIndex: 9999,
      }}
    >
      <div
        style={{
          background: '#fff',
          padding: 24,
          borderRadius: 8,
          maxWidth: 420,
          textAlign: 'center',
        }}
      >
        <h3>Enable sounds</h3>
        <p>
          Click to enable sounds for the app. This is required for some audio
          features to work.
        </p>
        <button
          onClick={handleClick}
          style={{
            padding: '8px 16px',
            borderRadius: 6,
            background: '#0078d4',
            color: '#fff',
            border: 'none',
          }}
        >
          Enable sounds
        </button>
      </div>
    </div>
  );
};

export default UnlockModal;
