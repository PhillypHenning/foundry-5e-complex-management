import { useInventoryStore } from '@/store/inventoryStore';
import { MAX_CARRY_WEIGHT } from '@/lib/constants';
import { cn } from '@/lib/utils';

export function ProfilePanel() {
  const { characterName, armor, primaryWeapons, stowedWeapons, getItem, getTotalWeight, getWeightPct } = useInventoryStore();
  const weight    = getTotalWeight();
  const weightPct = getWeightPct();

  // AC calculation: chest = base, others = additive bonus, off-hand shield = +2
  const chest   = getItem(armor.chest);
  const baseAC  = chest?.ac ?? 10;
  let totalAC   = baseAC;
  const breakdown: string[] = [chest ? `${chest.name} (${baseAC})` : `Base (10)`];

  const addSlot = (key: keyof typeof armor) => {
    if (key === 'chest') return;
    const item = getItem(armor[key]);
    if (item?.ac) { totalAC += item.ac; breakdown.push(`+${item.ac} ${item.name}`); }
  };
  (Object.keys(armor) as (keyof typeof armor)[]).forEach(addSlot);

  const offItem = getItem(primaryWeapons.off);
  if (offItem?.type === 'weapon' && offItem.ac) {
    totalAC += offItem.ac;
    breakdown.push(`+${offItem.ac} ${offItem.name}`);
  }

  // Weapon summary
  const mainItem = getItem(primaryWeapons.main);
  const stowed   = stowedWeapons.map(id => getItem(id)).filter(Boolean);

  const encumbranceLabel =
    weight > MAX_CARRY_WEIGHT * 0.9 ? 'Heavily Encumbered' :
    weight > MAX_CARRY_WEIGHT * 0.67 ? 'Encumbered' :
    'Unencumbered';

  const encumbranceColor =
    weight > MAX_CARRY_WEIGHT * 0.9 ? 'text-destructive' :
    weight > MAX_CARRY_WEIGHT * 0.67 ? 'text-yellow-400' :
    'text-green-400';

  return (
    <div className="flex flex-col gap-5">
      {/* Character */}
      <div className="flex flex-col items-center gap-2 pb-4 border-b border-border">
        <div className="w-16 h-16 rounded-full bg-muted border border-border flex items-center justify-center text-3xl">
          🧙
        </div>
        <h2 className="text-base font-semibold text-center leading-tight">{characterName || 'No character'}</h2>
      </div>

      {/* AC */}
      <div className="text-center">
        <div className="text-5xl font-bold text-primary">{totalAC}</div>
        <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Armor Class</div>
        <div className="mt-2 space-y-0.5">
          {breakdown.map((b, i) => (
            <div key={i} className="text-xs text-muted-foreground">{b}</div>
          ))}
        </div>
      </div>

      {/* Weight */}
      <div>
        <div className="flex justify-between text-xs mb-1">
          <span className="text-muted-foreground">Carry Weight</span>
          <span className="text-foreground">{weight.toFixed(1)} / {MAX_CARRY_WEIGHT} lb</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className={cn('h-full rounded-full transition-all', weightPct > 90 ? 'bg-destructive' : weightPct > 67 ? 'bg-yellow-400' : 'bg-primary')}
            style={{ width: `${weightPct}%` }}
          />
        </div>
        <div className={cn('text-xs mt-1', encumbranceColor)}>{encumbranceLabel}</div>
      </div>

      {/* Weapons at a glance */}
      <div>
        <div className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Weapons</div>
        <div className="flex flex-col gap-1.5">
          {mainItem ? (
            <div className="text-sm flex items-center gap-2">
              <span>{mainItem.icon}</span>
              <span className="font-medium">{mainItem.name}</span>
              {mainItem.damage && <span className="text-muted-foreground text-xs">{mainItem.damage}</span>}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">— No main hand</div>
          )}
          {stowed.map((w, i) => w && (
            <div key={i} className="text-xs text-muted-foreground flex items-center gap-1.5">
              <span>{w.icon}</span><span>{w.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
