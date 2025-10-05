import React, { createContext, useContext, useEffect, useState } from 'react';

export type FeatureFlags = Record<string, boolean>;

const FeatureToggleContext = createContext<{
  flags: FeatureFlags;
  refresh: () => Promise<void>;
  toggle: (name: string) => Promise<void>;
}>({ flags: {}, refresh: async () => {}, toggle: async () => {} });

export const FeatureToggleProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [flags, setFlags] = useState<FeatureFlags>({});

  const fetchFlags = async () => {
    try {
      const res = await fetch('/api/features');
      const j = await res.json();
      if (j && j.data) {
        const map: FeatureFlags = {};
        j.data.forEach((f: any) => (map[f.name] = f.enabled));
        setFlags(map);
      }
    } catch (e) {
      console.error('Failed fetching feature flags', e);
    }
  };

  useEffect(() => {
    fetchFlags();
  }, []);

  const toggle = async (name: string) => {
    try {
      await fetch(`/api/features/${encodeURIComponent(name)}/toggle`, {
        method: 'POST',
      });
      await fetchFlags();
    } catch (e) {
      console.error('Failed toggling feature', e);
    }
  };

  return (
    <FeatureToggleContext.Provider
      value={{ flags, refresh: fetchFlags, toggle }}
    >
      {children}
    </FeatureToggleContext.Provider>
  );
};

export const useFeatureToggles = () => useContext(FeatureToggleContext);

export default FeatureToggleContext;
