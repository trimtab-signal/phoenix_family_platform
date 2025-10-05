import React, { useEffect, useRef, useState } from 'react';
import { postPrefs } from '../../api/assistant';
import { useAppStore } from '../../store/appStore';

export default function ConsentPage() {
  const [consent, setConsent] = useState(false);
  const dense = useAppStore((state) => state.dense);
  const setDense = useAppStore((state) => state.setDense);
  const kidMode = useAppStore((state) => state.kidMode);
  const setKidMode = useAppStore((state) => state.setKidMode);
  const [lastSavedConsent, setLastSavedConsent] = useState<boolean | null>(
    null
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const successRef = useRef<HTMLDivElement | null>(null);
  const undoButtonRef = useRef<HTMLButtonElement | null>(null);
  const srAnnounceRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // try to fetch prefs from backend if an endpoint exists; otherwise keep defaults
  }, []);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const save = async () => {
    setSaving(true);
    setError(null);
    setShowSuccess(false);

    const prevSaved = lastSavedConsent;
    try {
      await postPrefs({ share_consent: consent, dense, kid_mode: kidMode });
      // success: remember last saved state and show a dismissible message with undo
      setLastSavedConsent(consent);
      setShowSuccess(true);
      // move focus to success area (undo button) for keyboard users / screen readers
      setTimeout(
        () => {
          if (undoButtonRef.current) undoButtonRef.current.focus();
          // also announce to SR-only region for extra clarity
          if (srAnnounceRef.current)
            srAnnounceRef.current.textContent = 'Preferences saved.';
        },
        prefersReducedMotion ? 0 : 150
      );
      // auto-dismiss the success message after a short interval, shorter if reduced motion
      const dismissMs = prefersReducedMotion ? 2500 : 5000;
      setTimeout(() => setShowSuccess(false), dismissMs);
    } catch (e) {
      // surface a simple error message so tests can detect failures
      setError('Error saving preferences');
    } finally {
      setSaving(false);
    }
  };

  // Parental PIN: PBKDF2 + salt stored in localStorage under 'parent_pin_record'
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [pinMode, setPinMode] = useState<'set' | 'verify'>('set');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const textEncoder = new TextEncoder();

  const generateSalt = (len = 16) => {
    const salt = crypto.getRandomValues(new Uint8Array(len));
    return salt;
  };

  const bufferToB64 = (buf: ArrayBuffer) => {
    const bytes = new Uint8Array(buf);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++)
      binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  };

  const b64ToBuffer = (b64: string) => {
    const binary = atob(b64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
    return bytes.buffer;
  };

  const derivePin = async (pin: string, salt: Uint8Array) => {
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      textEncoder.encode(pin),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );
    const derived = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: salt.buffer as ArrayBuffer,
        iterations: 250000,
        hash: 'SHA-256',
      },
      keyMaterial,
      256
    );
    return derived;
  };

  const setParentPinAsync = async (pin: string) => {
    const salt = generateSalt();
    const derived = await derivePin(pin, salt);
    const record = {
      salt: bufferToB64(salt.buffer),
      key: bufferToB64(derived),
    };
    localStorage.setItem('parent_pin_record', JSON.stringify(record));
  };

  const verifyParentPinAsync = async (pin: string) => {
    const raw = localStorage.getItem('parent_pin_record');
    if (!raw) return false;
    try {
      const rec = JSON.parse(raw);
      const saltBuf = b64ToBuffer(rec.salt);
      const derived = await derivePin(pin, new Uint8Array(saltBuf));
      const derivedB64 = bufferToB64(derived);
      return derivedB64 === rec.key;
    } catch (e) {
      console.error('verifyParentPinAsync failed', e);
      return false;
    }
  };

  const undo = async () => {
    // revert to previous saved value if we have one, otherwise toggle
    const revertTo = lastSavedConsent === null ? !consent : lastSavedConsent;
    setSaving(true);
    setError(null);
    try {
      await postPrefs({ share_consent: revertTo, dense, kid_mode: kidMode });
      setConsent(revertTo);
      setLastSavedConsent(revertTo);
      setShowSuccess(false);
      // return focus to the checkbox after undo
      const el = document.getElementById('share-consent') as HTMLElement | null;
      if (el) el.focus();
    } catch (e) {
      setError('Error undoing change');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2 id="consent-heading">Privacy & Sharing</h2>
      <p id="consent-desc">
        Control whether your assistant data and models may be shared for
        improvement.
      </p>

      <div style={{ marginTop: 12 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <input
            id="share-consent"
            type="checkbox"
            role="checkbox"
            aria-checked={consent}
            aria-labelledby="share-consent-label"
            aria-describedby="share-consent-help"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            data-testid="share-consent-checkbox"
          />
          <div>
            <label
              id="share-consent-label"
              htmlFor="share-consent"
              style={{ fontWeight: 600 }}
            >
              Allow sharing of anonymized assistant data for model improvements
            </label>
            <div
              id="share-consent-help"
              style={{ marginTop: 6, color: '#444' }}
            >
              We only share anonymized signals like interaction counts and
              feature usage. No raw messages are shared unless you opt in
              explicitly elsewhere.
            </div>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <input
              id="dense-ui"
              type="checkbox"
              checked={dense}
              onChange={(e) => setDense(e.target.checked)}
              data-testid="dense-ui-checkbox"
            />
            <div>
              <label htmlFor="dense-ui" style={{ fontWeight: 600 }}>
                Compact density (Dense UI)
              </label>
              <div style={{ marginTop: 6, color: '#444' }}>
                Reduce spacing, paddings and radii across the UI for a denser
                presentation suitable for small screens and quick demos.
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <input
              id="kid-mode"
              type="checkbox"
              checked={kidMode}
              onChange={async (e) => {
                const wantOn = e.target.checked;
                if (!wantOn && kidMode) {
                  // attempting to turn off kidMode: require parental PIN verification modal
                  setPinMode('verify');
                  setPinInput('');
                  setPinError(null);
                  setShowPinDialog(true);
                  return;
                }
                setKidMode(wantOn);
              }}
              data-testid="kid-mode-checkbox"
            />
            <div>
              <label htmlFor="kid-mode" style={{ fontWeight: 600 }}>
                Kid mode (Parental controls)
              </label>
              <div style={{ marginTop: 6, color: '#444' }}>
                When enabled, sensitive actions like model uploads and voice
                uploads are hidden and disabled for child users.
              </div>
            </div>
          </div>
          <div style={{ marginTop: 8 }}>
            <button
              type="button"
              onClick={() => {
                setPinMode('set');
                setPinInput('');
                setPinError(null);
                setShowPinDialog(true);
              }}
              style={{ padding: '6px 10px', borderRadius: 6 }}
            >
              Set / Change parental PIN
            </button>
          </div>
        </div>

        <div style={{ marginTop: 18 }}>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            aria-disabled={saving}
            style={{
              padding: '10px 16px',
              background: '#0b63ff',
              color: 'white',
              border: 'none',
              borderRadius: 6,
              fontSize: 15,
              cursor: saving ? 'not-allowed' : 'pointer',
            }}
            data-testid="save-preferences"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>

          <div style={{ marginTop: 12 }}>
            {/* SR-only live region for announcements */}
            <div
              ref={srAnnounceRef}
              aria-live="polite"
              aria-atomic="true"
              style={{
                position: 'absolute',
                left: -9999,
                top: 'auto',
                width: 1,
                height: 1,
                overflow: 'hidden',
              }}
            />
            <div
              aria-live="polite"
              aria-atomic="true"
              style={{ minHeight: 28 }}
            >
              {error && (
                <div role="alert" style={{ color: 'red' }}>
                  {error}
                </div>
              )}

              {showSuccess && (
                <div
                  ref={successRef}
                  role="status"
                  aria-label="Preferences saved"
                  style={{ display: 'flex', alignItems: 'center', gap: 12 }}
                >
                  <div style={{ color: '#065f46' }}>Preferences saved</div>
                  <button
                    ref={undoButtonRef}
                    type="button"
                    onClick={undo}
                    style={{ padding: '6px 10px', borderRadius: 6 }}
                    data-testid="undo-preferences"
                  >
                    Undo
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 18 }}>
          <button
            type="button"
            aria-expanded={helpOpen}
            aria-controls="decision-help"
            onClick={() => setHelpOpen((s) => !s)}
            style={{ marginTop: 8, padding: '8px 12px' }}
            data-testid="need-help-btn"
          >
            {helpOpen ? 'Hide guidance' : 'Need help deciding?'}
          </button>

          <div
            id="decision-help"
            data-hidden={!helpOpen}
            aria-hidden={!helpOpen}
            style={{ marginTop: 8 }}
          >
            <div
              style={{ background: '#f8fafc', padding: 12, borderRadius: 6 }}
            >
              <strong>Quick guide (simple):</strong>
              <ul>
                <li>
                  If you want better product improvements and don't mind
                  anonymized stats, turn this on.
                </li>
                <li>
                  If you prefer maximum privacy, leave it off — nothing will be
                  shared.
                </li>
                <li>
                  It's reversible — you can always change it later (or use Undo
                  right after saving).
                </li>
              </ul>
              <div style={{ marginTop: 6, color: '#333' }}>
                If you have sensory or attention needs, try turning it on for a
                week and see if it changes your experience; you can revert
                anytime.
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Inline custom PIN modal (simple demo modal, replaceable with MUI Dialog if desired) */}
      {showPinDialog && (
        <div
          style={{
            position: 'fixed',
            left: 0,
            top: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
          }}
        >
          <div
            style={{
              background: 'white',
              padding: 16,
              borderRadius: 8,
              width: 360,
              maxWidth: '90%',
            }}
            role="dialog"
            aria-modal="true"
          >
            <div style={{ marginBottom: 8, fontWeight: 700 }}>
              {pinMode === 'set' ? 'Set parental PIN' : 'Enter parental PIN'}
            </div>
            <div style={{ marginBottom: 8 }}>
              <input
                type="password"
                value={pinInput}
                onChange={(e) =>
                  setPinInput((e.target as HTMLInputElement).value)
                }
                style={{ width: '100%', padding: 8, fontSize: 16 }}
                aria-label="parent-pin"
              />
              {pinError && (
                <div style={{ color: 'red', marginTop: 8 }}>{pinError}</div>
              )}
            </div>
            <div
              style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}
            >
              <button
                onClick={() => {
                  setShowPinDialog(false);
                  setPinInput('');
                  setPinError(null);
                }}
                style={{ padding: '8px 12px' }}
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  setPinError(null);
                  if (!/^[0-9]{4,8}$/.test(pinInput)) {
                    setPinError('PIN must be 4-8 digits');
                    return;
                  }
                  try {
                    if (pinMode === 'set') {
                      await setParentPinAsync(pinInput);
                      setShowPinDialog(false);
                      setPinInput('');
                      alert('Parental PIN set');
                    } else {
                      const ok = await verifyParentPinAsync(pinInput);
                      if (!ok) {
                        setPinError('Incorrect PIN');
                        return;
                      }
                      // verified: turn off kidMode
                      setKidMode(false);
                      setShowPinDialog(false);
                      setPinInput('');
                    }
                  } catch (e) {
                    setPinError('Unexpected error');
                  }
                }}
                style={{
                  padding: '8px 12px',
                  background: '#0b63ff',
                  color: 'white',
                  border: 'none',
                  borderRadius: 6,
                }}
              >
                {pinMode === 'set' ? 'Save PIN' : 'Verify'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
