import React, { useEffect, useState } from 'react';
import { useFeatureToggles } from './FeatureToggleContext';
import { useSoundInit, usePlaySound, useSoundSettings } from './sound/useSound';
import './sound/settings.css';
import { useAppStore } from './store/appStore';
import { postPrefs } from './api/assistant';

// Local theme options come from themeConfigs in AppTheme; we import lazily to avoid circular deps in tests
let themeOptions: { [k: string]: { name: string } } = {};
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires, global-require
  const themeModule = require('./theme/AppTheme');
  themeOptions = themeModule.themeConfigs || {};
} catch (e) {
  // ignore in test environment where theme module may not be present
}

export const SettingsPanel: React.FC = () => {
  const { flags, toggle } = useFeatureToggles();
  useSoundInit();
  const play = usePlaySound();
  const { setEnabled, setVolume } = useSoundSettings();

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const v = localStorage.getItem('pf_sound_enabled');
      return v === null ? true : v === '1';
    } catch {
      return true;
    }
  });
  const [volume, setVol] = useState<number>(() => {
    try {
      const v = localStorage.getItem('pf_sound_volume');
      return v ? Number(v) : 1;
    } catch {
      return 1;
    }
  });

  const compactMode = useAppStore((state) => state.compact);
  const setCompact = useAppStore((state) => state.setCompact);
  const setTextSize = useAppStore((state) => state.setTextSize);
  const setReducedMotionOverride = useAppStore(
    (state) => state.setReducedMotionOverride
  );
  const setHighContrast = useAppStore((state) => state.setHighContrast);
  const currentTheme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);

  const [compactLocal, setCompactLocal] = useState<boolean>(() => {
    try {
      const v = localStorage.getItem('pf_compact');
      return v === '1';
    } catch {
      return compactMode || false;
    }
  });

  const [textSizeLocal, setTextSizeLocal] = useState<
    'small' | 'normal' | 'large'
  >(() => {
    try {
      const v = localStorage.getItem('pf_text_size');
      return (v as any) || 'normal';
    } catch {
      return 'normal';
    }
  });
  const [reducedMotionLocal, setReducedMotionLocal] = useState<boolean>(() => {
    try {
      const v = localStorage.getItem('pf_reduced_motion');
      return v === '1';
    } catch {
      return false;
    }
  });
  const [highContrastLocal, setHighContrastLocal] = useState<boolean>(() => {
    try {
      const v = localStorage.getItem('pf_high_contrast');
      return v === '1';
    } catch {
      return false;
    }
  });

  const [themeLocal, setThemeLocal] = useState<string>(() => {
    try {
      return (
        localStorage.getItem('familyTheme') || currentTheme || 'matteBlack'
      );
    } catch {
      return currentTheme || 'matteBlack';
    }
  });

  useEffect(() => {
    setEnabled(soundEnabled);
    try {
      localStorage.setItem('pf_sound_enabled', soundEnabled ? '1' : '0');
    } catch {}
  }, [soundEnabled, setEnabled]);

  useEffect(() => {
    // persist compact mode and update global store
    setCompact(compactLocal);
    try {
      localStorage.setItem('pf_compact', compactLocal ? '1' : '0');
    } catch {}
  }, [compactLocal, setCompact]);

  useEffect(() => {
    setTextSize(textSizeLocal);
    try {
      localStorage.setItem('pf_text_size', textSizeLocal);
    } catch {}
  }, [textSizeLocal, setTextSize]);

  useEffect(() => {
    setReducedMotionOverride(reducedMotionLocal);
    try {
      localStorage.setItem('pf_reduced_motion', reducedMotionLocal ? '1' : '0');
    } catch {}
  }, [reducedMotionLocal, setReducedMotionOverride]);

  useEffect(() => {
    setHighContrast(highContrastLocal);
    try {
      localStorage.setItem('pf_high_contrast', highContrastLocal ? '1' : '0');
    } catch {}
  }, [highContrastLocal, setHighContrast]);

  useEffect(() => {
    // persist theme selection and update global store
    setTheme(themeLocal);
    try {
      localStorage.setItem('familyTheme', themeLocal);
    } catch {}
  }, [themeLocal, setTheme]);

  useEffect(() => {
    setVolume(volume);
    try {
      localStorage.setItem('pf_sound_volume', String(volume));
    } catch {}
  }, [volume, setVolume]);

  return (
    <div className="settings-panel">
      <h3>Feature Toggles</h3>
      <ul className="feature-list">
        {Object.keys(flags).length === 0 && <li>Loading...</li>}
        {Object.entries(flags).map(([name, enabled]) => (
          <li key={name}>
            <label>
              <input
                type="checkbox"
                checked={enabled}
                onChange={() => toggle(name)}
              />{' '}
              {name}
            </label>
          </li>
        ))}
      </ul>

      <h3>Sound</h3>
      <div>
        <label>
          <input
            type="checkbox"
            checked={soundEnabled}
            onChange={(e) => setSoundEnabled(e.target.checked)}
          />{' '}
          Enable sounds
        </label>
      </div>
      <div style={{ marginTop: 8 }}>
        <label>
          Volume:{' '}
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVol(Number(e.target.value))}
          />
        </label>
      </div>
      <div style={{ marginTop: 8 }}>
        <button onClick={() => play('notify')}>Play test notify</button>
        <button style={{ marginLeft: 8 }} onClick={() => play('message')}>
          Play test message
        </button>
      </div>

      <h3 style={{ marginTop: 12 }}>Layout</h3>
      <div>
        <label>
          <input
            type="checkbox"
            checked={compactLocal}
            onChange={(e) => setCompactLocal(e.target.checked)}
          />{' '}
          Compact (denser layout)
        </label>
      </div>
      <div style={{ marginTop: 8 }}>
        <label>Text size: </label>
        <select
          value={textSizeLocal}
          onChange={(e) => setTextSizeLocal(e.target.value as any)}
        >
          <option value="small">Small</option>
          <option value="normal">Normal</option>
          <option value="large">Large</option>
        </select>
      </div>

      <div style={{ marginTop: 8 }}>
        <label>
          <input
            type="checkbox"
            checked={reducedMotionLocal}
            onChange={(e) => setReducedMotionLocal(e.target.checked)}
          />{' '}
          Reduced motion (override system)
        </label>
      </div>

      <div style={{ marginTop: 8 }}>
        <label>
          <input
            type="checkbox"
            checked={highContrastLocal}
            onChange={(e) => setHighContrastLocal(e.target.checked)}
          />{' '}
          High contrast mode
        </label>
      </div>

      <div style={{ marginTop: 8 }}>
        <button
          onClick={async () => {
            // Try to sync to backend; fall back to localStorage (already persisted in effects)
            try {
              await postPrefs({
                compact: compactLocal,
                textSize: textSizeLocal,
                reducedMotion: reducedMotionLocal,
                highContrast: highContrastLocal,
                theme: themeLocal,
              });
              // no-op; success
            } catch (e) {
              // backend not available or failed — we already persisted locally
              console.warn('Failed to sync preferences to backend', e);
            }
          }}
        >
          Sync preferences
        </button>
      </div>

      <h3 style={{ marginTop: 12 }}>Theme</h3>
      <div>
        <label>Choose theme: </label>
        <select
          value={themeLocal}
          onChange={(e) => setThemeLocal(e.target.value)}
        >
          {Object.keys(themeOptions).length > 0 ? (
            Object.entries(themeOptions).map(([key, cfg]) => (
              <option key={key} value={key}>
                {cfg.name || key}
              </option>
            ))
          ) : (
            // sensible defaults if themeOptions is missing (tests)
            <>
              <option value="matteBlack">Matte Black</option>
              <option value="dark">Dark</option>
              <option value="calm">Calm</option>
            </>
          )}
        </select>
      </div>
    </div>
  );
};

export default SettingsPanel;
