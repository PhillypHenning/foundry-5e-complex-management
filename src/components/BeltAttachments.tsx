import { useInventoryStore } from '@/store/inventoryStore';
import { BELT_ATTACHMENT_TYPES } from '@/lib/constants';
import { SlotDropdown } from './SlotDropdown';
import type { BeltAttachmentTypeId } from '@/types';

export function BeltAttachments() {
  const { beltAttachments, itemDb, getBeltSlots, setAttachmentType, setAttachmentItem } = useInventoryStore();
  const slots = getBeltSlots();
  const items = Array.from(itemDb.values());

  if (slots === 0) {
    return <p className="text-sm text-muted-foreground">Equip a belt to unlock attachment slots.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {beltAttachments.map((att, i) => {
        const typeDef = BELT_ATTACHMENT_TYPES.find(t => t.id === att.type);
        return (
          <div key={i} className="flex flex-col gap-2 p-3 rounded-lg border border-border bg-muted/30">
            <div className="flex items-center gap-2">
              <span className="text-base">{typeDef?.icon ?? '—'}</span>
              <select
                value={att.type ?? ''}
                onChange={e => setAttachmentType(i, (e.target.value as BeltAttachmentTypeId) || null)}
                className="flex-1 bg-muted border border-border rounded-md px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">— Select type —</option>
                {BELT_ATTACHMENT_TYPES.map(t => (
                  <option key={t.id} value={t.id}>{t.icon} {t.label}</option>
                ))}
              </select>
            </div>

            {typeDef && !typeDef.addsWeaponSlot && (
              <SlotDropdown
                label="Item"
                icon={typeDef.icon}
                value={att.item}
                items={items}
                accepts={typeDef.accepts}
                onChange={id => setAttachmentItem(i, id)}
                placeholder="— empty —"
              />
            )}

            {typeDef?.addsWeaponSlot && (
              <p className="text-xs text-muted-foreground pl-1">Adds a stowed weapon slot (see Weapons section)</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
