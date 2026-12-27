// Loads encrypted AES-256-GCM corpus datasets via Electron Main Process (in-memory only),
// with seamless web/dev fallback when running outside Electron.

export async function loadProtectedJson(filename) {
  if (typeof window !== 'undefined' && window.theravadaAPI?.vaultReadJson) {
    const res = await window.theravadaAPI.vaultReadJson(filename);
    if (res?.ok && res.data !== undefined) return res.data;
    if (res?.locked) {
      const err = new Error('VAULT_LOCKED');
      err.locked = true;
      throw err;
    }
    if (res?.notFound) return null;
  }
  const r = await fetch(`./data/${filename}`);
  if (!r.ok) return null;
  return r.json();
}
