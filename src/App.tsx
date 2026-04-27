import { useInventoryStore } from '@/store/inventoryStore';
import { CharacterSelect } from '@/components/CharacterSelect';
import { InventoryScreen } from '@/components/InventoryScreen';

export default function App() {
  const screen = useInventoryStore(s => s.screen);
  return screen === 'select' ? <CharacterSelect /> : <InventoryScreen />;
}
