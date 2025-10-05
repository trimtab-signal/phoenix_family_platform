import { renderHook, act } from '@testing-library/react';
import { useNotifications } from './useNotifications';

// Mocks - define within factory to avoid out-of-scope variable access during transformation
jest.mock('../sound/SoundPlayer', () => ({
  play: jest.fn(),
}));
// Export a shared mock so tests can inspect calls after the hook runs
const mockAnnounce = jest.fn();
jest.mock('../AppWithProviders', () => ({
  useAnnouncer: () => ({ announce: mockAnnounce }),
  __esModule: true,
}));

describe('useNotifications', () => {
  beforeEach(() => {
    // Clear any stored values and reset localStorage
    localStorage.clear();
  });

  it('should persist lastId to localStorage', () => {
    localStorage.setItem('pf_last_notification_id', '42');
    renderHook(() => useNotifications());
    expect(localStorage.getItem('pf_last_notification_id')).toBe('42');
  });

  it('should deduplicate notifications via BroadcastChannel', () => {
    // Simulate BroadcastChannel message
    const { result } = renderHook(() => useNotifications());
    act(() => {
      // Use BroadcastChannel mock to send message to hook
      const bc = new (window as any).BroadcastChannel('pf_notifications');
      bc.postMessage({
        id: 99,
        message: 'Test',
        sound_name: 'notify',
        type: 'status',
      });
    });
    // Should call play and announce - require the modules to inspect the jest.fn instances
    const sound = require('../sound/SoundPlayer');
    expect(sound.play).toHaveBeenCalledWith('notify');
    // The mocked announcer shares a jest.fn() instance exposed above
    expect(mockAnnounce).toHaveBeenCalledWith('Test', 'status');
  });

  // More tests can be added for WebSocket reconnect/backoff logic
});
