// "Restoration needed?" on Review and submit (inspector's idea, 2026-12-22).
// One tap for "No", or tap each surface the dig disturbed. Red until answered.
import { View } from 'react-native';
import { useStore } from '../store';
import { C } from '../theme';
import type { Surface } from '../types';
import { Chip, Row, T } from './parts';

export const SURFACES: Surface[] = ['Lawn', 'Concrete', 'Asphalt', 'Pavers', 'Other'];

export function RestorationPicker({ id }: { id: string }) {
  const { st, update } = useStore();
  const picked = st.inspections[id]?.restoration;
  const set = (next: Surface[]) =>
    update((d) => {
      const ins = (d.inspections[id] ??= { findings: {}, skips: {} });
      ins.restoration = next;
    });
  const toggle = (s: Surface) => {
    const cur = picked ?? [];
    set(cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]);
  };
  return (
    <View style={{ borderWidth: 2, borderColor: picked ? C.faint : C.red, borderRadius: 14, padding: 12, gap: 10 }}>
      <T b size={17}>Restoration needed?</T>
      <Row gap={8}>
        <Chip label="No" on={picked !== undefined && picked.length === 0} onPress={() => set([])} style={{ width: '31.5%' }} />
        {SURFACES.map((s) => (
          <Chip key={s} label={s} on={!!picked?.includes(s)} onPress={() => toggle(s)} style={{ width: '31.5%' }} />
        ))}
      </Row>
    </View>
  );
}
