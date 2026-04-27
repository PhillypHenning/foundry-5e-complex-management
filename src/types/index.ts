export type ItemType =
  | 'weapon' | 'armor' | 'shield' | 'ammunition'
  | 'consumable' | 'scroll' | 'wand' | 'tool';

export type ArmorSlotKey = 'head' | 'chest' | 'arms' | 'legs' | 'hands' | 'feet' | 'cape' | 'belt';
export type WeaponSlotKey = 'main' | 'off';

export interface Item {
  id: string;
  name: string;
  type: ItemType;
  slot: string;
  weight: number;
  ac: number;
  damage: string;
  damageType: string;
  rarity: string;
  description: string;
  icon: string;
  charges: number;
  maxCharges: number;
  slotsProvided: number;
}

export type BeltAttachmentTypeId =
  | 'quick-grab' | 'weapon-loop' | 'quiver'
  | 'scroll-case' | 'lantern-hook' | 'pouch';

export interface BeltAttachmentTypeDef {
  id: BeltAttachmentTypeId;
  label: string;
  description: string;
  icon: string;
  accepts: ItemType[];
  addsWeaponSlot?: boolean;
}

export interface BeltAttachment {
  type: BeltAttachmentTypeId | null;
  item: string | null; // itemId
}

export interface ArmorSlotDef {
  key: ArmorSlotKey;
  label: string;
  icon: string;
  accepts: ItemType[];
}

// ── Foundry API shapes ────────────────────────────────────────────────────────

export interface FoundryActor {
  _id: string;
  name: string;
  type?: string;
  img?: string;
}

export interface FoundrySettings {
  apiKey: string;
  clientId: string;
}
