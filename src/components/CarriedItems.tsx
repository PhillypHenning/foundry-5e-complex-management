import { useInventoryStore } from '@/store/inventoryStore';
import type { ItemType } from '@/types';

const TYPE_LABELS: Record<ItemType, string> = {
  weapon:     'Weapons',
  armor:      'Armor',
  shield:     'Shields',
  ammunition: 'Ammunition',
  consumable: 'Consumables',
  scroll:     'Scrolls',
  wand:       'Wands',
  tool:       'Tools & Misc',
};

export function CarriedItems() {
  const { carriedItems, getItem } = useInventoryStore();
  const items = carriedItems.map(id => getItem(id)).filter(Boolean);

  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">No carried items.</p>;
  }

  // Group by type
  const groups = new Map<ItemType, typeof items>();
  for (const item of items) {
    if (!item) continue;
    const g = groups.get(item.type) ?? [];
    g.push(item);
    groups.set(item.type, g);
  }

  return (
    <div className="flex flex-col gap-6">
      {Array.from(groups.entries()).map(([type, groupItems]) => (
        <div key={type}>
          <h3 className="text-sm font-medium text-muted-foreground mb-2">{TYPE_LABELS[type] ?? type}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
            {groupItems.map(item => item && (
              <div
                key={item.id}
                className="flex items-start gap-3 p-3 rounded-lg bg-card border border-border"
              >
                <span className="text-xl shrink-0">{item.icon}</span>
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{item.name}</div>
                  <div className="flex gap-2 text-xs text-muted-foreground mt-0.5 flex-wrap">
                    {item.weight > 0 && <span>{item.weight} lb</span>}
                    {item.damage && <span>{item.damage} {item.damageType}</span>}
                    {item.ac > 0 && <span>AC {item.ac}</span>}
                    {item.charges > 0 && <span>{item.charges}/{item.maxCharges} charges</span>}
                  </div>
                  {item.description && (
                    <div className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.description}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
