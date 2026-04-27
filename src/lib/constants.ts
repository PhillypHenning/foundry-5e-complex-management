import type { ArmorSlotDef, BeltAttachmentTypeDef } from '@/types';

export const ARMOR_SLOTS: ArmorSlotDef[] = [
  { key: 'head',  label: 'Head',  icon: '🪖', accepts: ['armor'] },
  { key: 'chest', label: 'Chest', icon: '🛡️', accepts: ['armor'] },
  { key: 'arms',  label: 'Arms',  icon: '💪', accepts: ['armor'] },
  { key: 'legs',  label: 'Legs',  icon: '🦵', accepts: ['armor'] },
  { key: 'hands', label: 'Hands', icon: '🧤', accepts: ['armor'] },
  { key: 'feet',  label: 'Feet',  icon: '👢', accepts: ['armor'] },
  { key: 'cape',  label: 'Cape',  icon: '🧣', accepts: ['armor'] },
  { key: 'belt',  label: 'Belt',  icon: '🎗️', accepts: ['armor', 'tool'] },
];

export const BELT_ATTACHMENT_TYPES: BeltAttachmentTypeDef[] = [
  { id: 'quick-grab',   label: 'Quick Grab',   icon: '⚡', description: 'Holds a single item for fast retrieval.',     accepts: ['consumable', 'scroll', 'wand', 'tool', 'weapon'] },
  { id: 'weapon-loop',  label: 'Weapon Loop',  icon: '⚔️', description: 'Adds a stowed weapon slot.',                  accepts: ['weapon'],                                          addsWeaponSlot: true },
  { id: 'quiver',       label: 'Quiver',       icon: '🏹', description: 'Holds ammunition.',                           accepts: ['ammunition'] },
  { id: 'scroll-case',  label: 'Scroll Case',  icon: '📜', description: 'Holds a scroll.',                             accepts: ['scroll'] },
  { id: 'lantern-hook', label: 'Lantern Hook', icon: '🪔', description: 'Holds a lantern or light source.',            accepts: ['tool'] },
  { id: 'pouch',        label: 'Pouch',        icon: '👝', description: 'Holds small items or coin.',                  accepts: ['consumable', 'tool', 'ammunition'] },
];

export const MAX_CARRY_WEIGHT = 150;
