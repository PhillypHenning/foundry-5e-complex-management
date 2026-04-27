import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Settings, RefreshCw } from 'lucide-react';
import { useInventoryStore } from '@/store/inventoryStore';
import { fetchActors, fetchActorDetails } from '@/lib/foundryApi';
import { mapActor } from '@/lib/foundryMapper';
import { SettingsModal } from './SettingsModal';

export function CharacterSelect() {
  const { settings, loadCharacter } = useInventoryStore();
  const [settingsOpen, setSettingsOpen] = useState(!settings.apiKey);
  const [loadingUuid, setLoadingUuid] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data: actors = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['actors', settings.apiKey, settings.clientId],
    queryFn:  () => fetchActors(settings),
    enabled:  !!settings.apiKey,
    retry: 1,
  });

  async function selectCharacter(uuid: string) {
    setLoadingUuid(uuid);
    setError(null);
    try {
      const raw    = await fetchActorDetails(settings, uuid);
      const mapped = mapActor(raw);
      loadCharacter(uuid, mapped);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoadingUuid(null);
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="flex items-center justify-between px-6 py-4 border-b border-border">
        <h1 className="text-xl font-semibold tracking-tight">Character Inventory</h1>
        <div className="flex gap-2">
          <button
            onClick={() => refetch()}
            disabled={!settings.apiKey || isLoading}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors disabled:opacity-40"
            title="Refresh"
          >
            <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => setSettingsOpen(true)}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            title="Settings"
          >
            <Settings size={16} />
          </button>
        </div>
      </header>

      <main className="flex-1 p-6">
        {!settings.apiKey && (
          <div className="text-center py-20">
            <p className="text-muted-foreground mb-4">Configure your FoundryVTT connection to get started.</p>
            <button onClick={() => setSettingsOpen(true)} className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm hover:opacity-90 transition-opacity">
              Open Settings
            </button>
          </div>
        )}

        {settings.apiKey && isLoading && (
          <div className="text-center py-20">
            <RefreshCw size={24} className="animate-spin mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground text-sm">Loading characters…</p>
          </div>
        )}

        {settings.apiKey && isError && (
          <div className="text-center py-20">
            <p className="text-destructive text-sm mb-4">Failed to load characters. Check your API key and connection.</p>
            <button onClick={() => setSettingsOpen(true)} className="px-4 py-2 text-sm rounded-lg bg-secondary text-secondary-foreground hover:bg-accent transition-colors">
              Open Settings
            </button>
          </div>
        )}

        {error && (
          <p className="text-destructive text-sm mb-4 text-center">{error}</p>
        )}

        {actors.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-w-4xl mx-auto">
            {actors.map(actor => (
              <button
                key={actor._id}
                onClick={() => selectCharacter(actor._id)}
                disabled={loadingUuid === actor._id}
                className="group flex flex-col items-center gap-3 p-5 rounded-xl bg-card border border-border hover:border-primary hover:bg-accent transition-all disabled:opacity-60"
              >
                <div className="w-16 h-16 rounded-full bg-muted border border-border flex items-center justify-center overflow-hidden">
                  {actor.img ? (
                    <img src={actor.img} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl">🧙</span>
                  )}
                </div>
                <span className="text-sm font-medium text-center leading-tight group-hover:text-primary transition-colors">
                  {loadingUuid === actor._id ? 'Loading…' : actor.name}
                </span>
              </button>
            ))}
          </div>
        )}

        {settings.apiKey && !isLoading && !isError && actors.length === 0 && (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-sm">No characters found. Make sure a world is online.</p>
          </div>
        )}
      </main>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
