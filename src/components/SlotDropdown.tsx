import type { Item, ItemType } from '@/types';
import { cn } from '@/lib/utils';

interface Props {
  label: string;
  icon: string;
  value: string | null;
  items: Item[];
  accepts: ItemType[];
  onChange: (id: string | null) => void;
  placeholder?: string;
}

export function SlotDropdown({ label, icon, value, items, accepts, onChange, placeholder = '— empty —' }: Props) {
  const filtered = items.filter(i => accepts.includes(i.type));
  const selected = filtered.find(i => i.id === value) ?? null;

  return (
    <div className="flex items-center gap-3">
      <span className="text-lg w-7 text-center shrink-0" title={label}>{icon}</span>
      <div className="flex flex-col flex-1 min-w-0">
        <span className="text-xs text-muted-foreground mb-0.5">{label}</span>
        <select
          value={value ?? ''}
          onChange={e => onChange(e.target.value || null)}
          className={cn(
            'w-full bg-muted border border-border rounded-md px-2 py-1.5 text-sm',
            'focus:outline-none focus:ring-2 focus:ring-ring text-foreground',
            'cursor-pointer'
          )}
        >
          <option value="">{placeholder}</option>
          {filtered.map(item => (
            <option key={item.id} value={item.id}>
              {item.icon} {item.name}
              {item.ac ? ` (AC ${item.ac})` : ''}
              {item.damage ? ` (${item.damage})` : ''}
            </option>
          ))}
        </select>
      </div>
      {selected && (
        <div className="shrink-0 text-xs text-muted-foreground text-right hidden sm:block">
          {selected.weight > 0 && <div>{selected.weight} lb</div>}
          {selected.ac > 0 && <div>AC {selected.ac}</div>}
        </div>
      )}
    </div>
  );
}
