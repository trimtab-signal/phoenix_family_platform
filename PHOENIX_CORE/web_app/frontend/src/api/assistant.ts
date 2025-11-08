// Minimal assistant API client
export async function getRecent() {
  const res = await fetch('/api/assistant/recent');
  return res.json();
}

export async function postPrefs(prefs: any) {
  const res = await fetch('/api/assistant/prefs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(prefs),
  });
  return res.json();
}

export async function seedDaily() {
  const res = await fetch('/api/assistant/seed-daily', { method: 'POST' });
  return res.json();
}
