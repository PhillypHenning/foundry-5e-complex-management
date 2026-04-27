import type { Item, ItemType, ArmorSlotKey } from '@/types';

export interface MappedActor {
  characterName: string;
  armor: Record<ArmorSlotKey, string | null>;
  primaryWeapons: { main: string | null; off: string | null };
  carriedItems: string[];
  items: Map<string, Item>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Raw = any;

export function mapActor(raw: Raw): MappedActor {
  const actor = raw?.data ?? raw;

  const result: MappedActor = {
    characterName: actor.name ?? 'Unknown',
    armor: { head: null, chest: null, arms: null, legs: null, hands: null, feet: null, cape: null, belt: null },
    primaryWeapons: { main: null, off: null },
    carriedItems: [],
    items: new Map(),
  };

  for (const rawItem of (actor.items ?? [])) {
    const item = mapItem(rawItem);
    if (!item) continue;

    result.items.set(item.id, item);

    if (!rawItem.system?.equipped) {
      result.carriedItems.push(item.id);
      continue;
    }

    const slot = detectEquipSlot(rawItem);
    if (slot === 'main') result.primaryWeapons.main = item.id;
    else if (slot === 'off') result.primaryWeapons.off = item.id;
    else if (slot && slot in result.armor) result.armor[slot as ArmorSlotKey] = item.id;
  }

  return result;
}

function mapItem(raw: Raw): Item | null {
  const sys  = raw.system ?? {};
  const type = mapType(raw.type, sys);
  if (!type) return null;

  const dmg     = sys.damage ?? {};
  const formula = dmg.base?.formula ?? dmg.parts?.[0]?.[0] ?? '';
  const dmgType = dmg.base?.type    ?? dmg.parts?.[0]?.[1] ?? '';

  return {
    id:           `fvtt_${raw._id ?? raw.id}`,
    name:         raw.name ?? 'Unknown',
    type,
    slot:         itemSlotField(raw),
    weight:       sys.weight?.value ?? 0,
    ac:           sys.armor?.value  ?? 0,
    damage:       formula,
    damageType:   dmgType,
    rarity:       sys.rarity ?? 'common',
    description:  sys.description?.value ? strip(sys.description.value) : '',
    icon:         itemIcon(raw.type, sys),
    charges:      sys.uses?.value ?? 0,
    maxCharges:   sys.uses?.max   ?? 0,
    slotsProvided: 0,
  };
}

function mapType(dndType: string, sys: Raw): ItemType | null {
  switch (dndType) {
    case 'weapon':    return 'weapon';
    case 'equipment': return sys.armor?.type === 'shield' ? 'weapon' : 'armor';
    case 'consumable':
      if (sys.consumableType === 'scroll') return 'scroll';
      if (sys.consumableType === 'wand')   return 'wand';
      if (sys.consumableType === 'ammo')   return 'ammunition';
      return 'consumable';
    case 'tool': return 'tool';
    case 'loot': return 'tool';
    default:     return null;
  }
}

function detectEquipSlot(raw: Raw): string | null {
  const sys       = raw.system ?? {};
  const armorType = sys.armor?.type ?? '';
  const base      = (sys.baseItem ?? raw.name ?? '').toLowerCase();

  if (raw.type === 'weapon')   return armorType === 'shield' ? 'off' : 'main';
  if (armorType === 'shield')  return 'off';

  if (raw.type === 'equipment') {
    if (['light', 'medium', 'heavy'].includes(armorType)) return 'chest';

    const slotMap: { slot: string; keys: string[] }[] = [
      { slot: 'head',  keys: ['helmet','helm','hat','cap','hood','crown','circlet','headband'] },
      { slot: 'hands', keys: ['glove','gauntlet','bracer','grip'] },
      { slot: 'feet',  keys: ['boot','shoe','sandal','slipper'] },
      { slot: 'cape',  keys: ['cloak','cape','mantle','robe'] },
      { slot: 'legs',  keys: ['legging','greave','pant','breech','chausses'] },
      { slot: 'arms',  keys: ['vambrace','armguard','armour'] },
      { slot: 'belt',  keys: ['belt','girdle','sash'] },
    ];

    for (const { slot, keys } of slotMap) {
      if (keys.some(k => base.includes(k))) return slot;
    }
    return 'chest';
  }

  return null;
}

function itemSlotField(raw: Raw): string {
  const s = detectEquipSlot(raw);
  if (s === 'main') return 'main-hand';
  if (s === 'off')  return 'off-hand';
  return s ?? 'chest';
}

function itemIcon(type: string, sys: Raw): string {
  const base = (sys.baseItem ?? '').toLowerCase();
  const at   = sys.armor?.type ?? '';
  if (at === 'shield')                                      return '🛡️';
  if (type === 'weapon') {
    if (base.includes('bow'))                               return '🏹';
    if (base.includes('axe'))                               return '🪓';
    if (base.includes('dagger') || base.includes('knife'))  return '🗡️';
    if (base.includes('staff')  || base.includes('wand'))   return '🪄';
    return '⚔️';
  }
  if (type === 'equipment') {
    if (['heavy', 'medium'].includes(at)) return '🛡️';
    return '🥋';
  }
  if (type === 'consumable') return '🧪';
  if (type === 'tool')       return '🔧';
  return '📦';
}

function strip(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 150);
}
