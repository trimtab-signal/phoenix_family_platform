import { useEffect, useCallback } from 'react';
import SoundPlayer from './SoundPlayer';

export function useSoundInit() {
  useEffect(() => {
    SoundPlayer.preload({
      notify: '/sounds/notify.ogg',
      message: '/sounds/message.ogg',
    }).catch(() => {});
  }, []);
}

export function usePlaySound() {
  return useCallback((name: string) => SoundPlayer.play(name), []);
}

export function useSoundSettings() {
  return {
    setEnabled: (v: boolean) => SoundPlayer.setEnabled(v),
    setVolume: (v: number) => SoundPlayer.setVolume(v),
  };
}
