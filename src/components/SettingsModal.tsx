import { useState } from 'react';
import { X } from 'lucide-react';
import { useInventoryStore } from '@/store/inventoryStore';
import { testConnection } from '@/lib/foundryApi';
import { cn } from '@/lib/utils';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: Props) {
  const { settings, updateSettings } = useInventoryStore();
  const [apiKey,   setApiKey]   = useState(settings.apiKey);
  const [clientId, setClientId] = useState(settings.clientId);
  const [status,   setStatus]   = useState<{ ok: boolean; msg: string } | null>(null);
  const [loading,  setLoading]  = useState(false);

  if (!open) return null;

  async function handleSave() {
    const next = { apiKey: apiKey.trim(), clientId: clientId.trim() };
    if (!next.apiKey) { setStatus({ ok: false, msg: 'API key is required.' }); return; }
    setLoading(true);
    setStatus(null);
    try {
      const msg = await testConnection(next);
      updateSettings(next);
      setStatus({ ok: true, msg });
    } catch (e) {
      setStatus({ ok: false, msg: e instanceof Error ? e.message : String(e) });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-card border border-border rounded-xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-foreground">FoundryVTT Connection</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X size={18} />
          </button>
        </div>

        <label className="block text-sm text-muted-foreground mb-1">API Key</label>
        <input
          type="password"
          value={apiKey}
          onChange={e => setApiKey(e.target.value)}
          placeholder="foundryrestapi.com key"
          className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground mb-4 focus:outline-none focus:ring-2 focus:ring-ring"
        />

        <label className="block text-sm text-muted-foreground mb-1">
          Client ID <span className="text-xs opacity-60">(optional if one world is online)</span>
        </label>
        <input
          type="text"
          value={clientId}
          onChange={e => setClientId(e.target.value)}
          placeholder="fvtt_…"
          className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground mb-5 focus:outline-none focus:ring-2 focus:ring-ring"
        />

        {status && (
          <p className={cn('text-sm mb-4', status.ok ? 'text-green-400' : 'text-destructive')}>
            {status.ok ? '✓ ' : '✗ '}{status.msg}
          </p>
        )}

        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg bg-secondary text-secondary-foreground hover:bg-accent transition-colors">
            Cancel
          </button>
          <button onClick={handleSave} disabled={loading} className="px-4 py-2 text-sm rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50">
            {loading ? 'Testing…' : 'Save & Connect'}
          </button>
        </div>
      </div>
    </div>
  );
}
