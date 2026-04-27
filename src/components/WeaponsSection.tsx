import { useInventoryStore } from '@/store/inventoryStore';
import { SlotDropdown } from './SlotDropdown';

export function WeaponsSection() {
  const { primaryWeapons, stowedWeapons, itemDb, setWeapon } = useInventoryStore();
  const items = Array.from(itemDb.values());

  return (
    <div className="flex flex-col gap-3">
      <SlotDropdown
        label="Main Hand"
        icon="⚔️"
        value={primaryWeapons.main}
        items={items}
        accepts={['weapon']}
        onChange={id => setWeapon('main', id)}
      />
      <SlotDropdown
        label="Off Hand"
        icon="🛡️"
        value={primaryWeapons.off}
        items={items}
        accepts={['weapon']}
        onChange={id => setWeapon('off', id)}
      />
      {stowedWeapons.map((id, i) => (
        <SlotDropdown
          key={i}
          label={`Stowed ${i + 1}`}
          icon="⚔️"
          value={id}
          items={items}
          accepts={['weapon']}
          onChange={wid => setWeapon(i, wid)}
        />
      ))}
    </div>
  );
}
