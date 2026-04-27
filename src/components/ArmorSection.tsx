import { useInventoryStore } from '@/store/inventoryStore';
import { ARMOR_SLOTS } from '@/lib/constants';
import { SlotDropdown } from './SlotDropdown';
import type { ArmorSlotKey } from '@/types';

export function ArmorSection() {
  const { armor, itemDb, equipArmor } = useInventoryStore();
  const items = Array.from(itemDb.values());

  return (
    <div className="flex flex-col gap-3">
      {ARMOR_SLOTS.map(slot => (
        <SlotDropdown
          key={slot.key}
          label={slot.label}
          icon={slot.icon}
          value={armor[slot.key]}
          items={items}
          accepts={slot.accepts}
          onChange={id => equipArmor(slot.key as ArmorSlotKey, id)}
        />
      ))}
    </div>
  );
}
