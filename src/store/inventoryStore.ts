import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Item, ArmorSlotKey, BeltAttachment, BeltAttachmentTypeId, FoundrySettings } from '@/types';
import { BELT_ATTACHMENT_TYPES, MAX_CARRY_WEIGHT } from '@/lib/constants';
import { loadSettings, saveSettings } from '@/lib/foundryApi';
import type { MappedActor } from '@/lib/foundryMapper';

export type Screen = 'select' | 'inventory';

interface InventoryStore {
  screen: Screen;
  setScreen: (s: Screen) => void;

  settings: FoundrySettings;
  updateSettings: (s: FoundrySettings) => void;

  itemDb: Map<string, Item>;

  characterName: string;
  characterUuid: string;

  armor: Record<ArmorSlotKey, string | null>;
  primaryWeapons: { main: string | null; off: string | null };
  stowedWeapons: (string | null)[];
  beltAttachments: BeltAttachment[];
  carriedItems: string[];

  loadCharacter: (uuid: string, mapped: MappedActor) => void;
  clearInventory: () => void;
  equipArmor: (slot: ArmorSlotKey, itemId: string | null) => void;
  setWeapon: (slot: 'main' | 'off' | number, itemId: string | null) => void;
  setAttachmentType: (index: number, typeId: BeltAttachmentTypeId | null) => void;
  setAttachmentItem: (index: number, itemId: string | null) => void;

  getItem: (id: string | null) => Item | null;
  getTotalWeight: () => number;
  getWeightPct: () => number;
  getBeltSlots: () => number;
}

const EMPTY_ARMOR: Record<ArmorSlotKey, string | null> = {
  head: null, chest: null, arms: null, legs: null,
  hands: null, feet: null, cape: null, belt: null,
};

function countLoops(beltAttachments: BeltAttachment[]): number {
  return beltAttachments.filter(
    a => BELT_ATTACHMENT_TYPES.find(t => t.id === a.type)?.addsWeaponSlot
  ).length;
}

function syncedStowedWeapons(sw: (string | null)[], loops: number): (string | null)[] {
  const next = [...sw];
  while (next.length > loops) next.pop();
  while (next.length < loops) next.push(null);
  return next;
}

function syncedBeltAttachments(ba: BeltAttachment[], slots: number): BeltAttachment[] {
  const next = [...ba];
  while (next.length > slots) next.pop();
  while (next.length < slots) next.push({ type: null, item: null });
  return next;
}

export const useInventoryStore = create<InventoryStore>()(
  persist(
    (set, get) => ({
      screen: 'select',
      setScreen: screen => set({ screen }),

      settings: loadSettings(),
      updateSettings: settings => {
        saveSettings(settings);
        set({ settings });
      },

      itemDb: new Map(),
      characterName: '',
      characterUuid: '',

      armor: { ...EMPTY_ARMOR },
      primaryWeapons: { main: null, off: null },
      stowedWeapons: [],
      beltAttachments: [],
      carriedItems: [],

      loadCharacter: (uuid, mapped) => {
        const newDb = new Map(get().itemDb);
        mapped.items.forEach((item, id) => newDb.set(id, item));

        const beltItem = mapped.items.get(mapped.armor.belt ?? '') ?? null;
        const beltSlots = beltItem?.slotsProvided ?? 0;
        const ba = syncedBeltAttachments([], beltSlots);
        const sw = syncedStowedWeapons([], countLoops(ba));

        set({
          itemDb: newDb,
          characterName: mapped.characterName,
          characterUuid: uuid,
          armor: { ...EMPTY_ARMOR, ...mapped.armor },
          primaryWeapons: { ...mapped.primaryWeapons },
          stowedWeapons: sw,
          beltAttachments: ba,
          carriedItems: [...mapped.carriedItems],
          screen: 'inventory',
        });
      },

      clearInventory: () =>
        set({
          armor: { ...EMPTY_ARMOR },
          primaryWeapons: { main: null, off: null },
          stowedWeapons: [],
          beltAttachments: [],
          carriedItems: [],
        }),

      equipArmor: (slot, itemId) => {
        set(s => {
          const armor = { ...s.armor, [slot]: itemId };
          if (slot !== 'belt') return { armor };
          const beltItem = s.itemDb.get(itemId ?? '') ?? null;
          const beltSlots = beltItem?.slotsProvided ?? 0;
          const ba = syncedBeltAttachments(s.beltAttachments, beltSlots);
          const sw = syncedStowedWeapons(s.stowedWeapons, countLoops(ba));
          return { armor, beltAttachments: ba, stowedWeapons: sw };
        });
      },

      setWeapon: (slot, itemId) =>
        set(s => {
          if (slot === 'main') return { primaryWeapons: { ...s.primaryWeapons, main: itemId } };
          if (slot === 'off')  return { primaryWeapons: { ...s.primaryWeapons, off: itemId } };
          const sw = [...s.stowedWeapons];
          sw[slot as number] = itemId;
          return { stowedWeapons: sw };
        }),

      setAttachmentType: (index, typeId) =>
        set(s => {
          const ba = [...s.beltAttachments];
          ba[index] = { type: typeId, item: null };
          const sw = syncedStowedWeapons(s.stowedWeapons, countLoops(ba));
          return { beltAttachments: ba, stowedWeapons: sw };
        }),

      setAttachmentItem: (index, itemId) =>
        set(s => {
          const ba = [...s.beltAttachments];
          ba[index] = { ...ba[index], item: itemId };
          return { beltAttachments: ba };
        }),

      getItem: id => (id ? (get().itemDb.get(id) ?? null) : null),

      getTotalWeight: () => {
        const s = get();
        let w = 0;
        const add = (id: string | null | undefined) => {
          if (!id) return;
          w += s.itemDb.get(id)?.weight ?? 0;
        };
        Object.values(s.armor).forEach(add);
        add(s.primaryWeapons.main);
        add(s.primaryWeapons.off);
        s.stowedWeapons.forEach(add);
        s.beltAttachments.forEach(a => add(a.item));
        s.carriedItems.forEach(add);
        return w;
      },

      getWeightPct: () => Math.min(100, (get().getTotalWeight() / MAX_CARRY_WEIGHT) * 100),

      getBeltSlots: () => {
        const belt = get().getItem(get().armor.belt);
        return belt?.slotsProvided ?? 0;
      },
    }),
    {
      name: 'fvtt-inventory',
      partialize: s => ({
        characterName: s.characterName,
        characterUuid: s.characterUuid,
        armor: s.armor,
        primaryWeapons: s.primaryWeapons,
        stowedWeapons: s.stowedWeapons,
        beltAttachments: s.beltAttachments,
        carriedItems: s.carriedItems,
      }),
    }
  )
);
