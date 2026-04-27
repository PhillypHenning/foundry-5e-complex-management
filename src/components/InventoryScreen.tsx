import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, RefreshCw, Trash2, Settings } from 'lucide-react';
import { useInventoryStore } from '@/store/inventoryStore';
import { fetchActorDetails } from '@/lib/foundryApi';
import { mapActor } from '@/lib/foundryMapper';
import { ArmorSection } from './ArmorSection';
import { WeaponsSection } from './WeaponsSection';
import { BeltAttachments } from './BeltAttachments';
import { ProfilePanel } from './ProfilePanel';
import { CarriedItems } from './CarriedItems';
import { SettingsModal } from './SettingsModal';

export function InventoryScreen() {
  const { characterName, characterUuid, settings, setScreen, loadCharacter, clearInventory, carriedItems } = useInventoryStore();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const { refetch } = useQuery({
    queryKey: ['actor', characterUuid],
    queryFn: () => fetchActorDetails(settings, characterUuid),
    enabled: false,
  });

  async function syncCharacter() {
    setSyncing(true);
    try {
      const { data } = await refetch();
      if (data) loadCharacter(characterUuid, mapActor(data));
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setScreen('select')}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={16} /> Characters
          </button>
          <span className="text-border">/</span>
          <h1 className="text-base font-semibold">{characterName}</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={syncCharacter}
            disabled={syncing || !characterUuid}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg bg-secondary text-secondary-foreground hover:bg-accent transition-colors disabled:opacity-50"
          >
            <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
            Sync
          </button>
          <button
            onClick={clearInventory}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg bg-destructive/20 text-destructive hover:bg-destructive/30 transition-colors"
          >
            <Trash2 size={14} /> Clear
          </button>
          <button
            onClick={() => setSettingsOpen(true)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            <Settings size={16} />
          </button>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_1fr_260px] gap-0 divide-x divide-border">
        {/* Left: Armor */}
        <div className="p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Armor</h2>
          <ArmorSection />
        </div>

        {/* Mid: Weapons + Belt */}
        <div className="p-6 flex flex-col gap-8">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Weapons</h2>
            <WeaponsSection />
          </div>
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Belt Attachments</h2>
            <BeltAttachments />
          </div>
        </div>

        {/* Right: Profile */}
        <div className="p-6 bg-card/50">
          <ProfilePanel />
        </div>
      </main>

      {/* Carried Items */}
      <section className="border-t border-border p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
          Inventory
          {carriedItems.length > 0 && (
            <span className="ml-2 text-xs bg-muted text-muted-foreground rounded-full px-2 py-0.5">{carriedItems.length}</span>
          )}
        </h2>
        <CarriedItems />
      </section>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
