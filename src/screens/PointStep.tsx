// One step = one screen: photos, material, magnet, inches past fitting, splice.
// Nothing is forced here; anything missing is listed once, at Submit.
import { View } from 'react-native';
import { useNav } from '../nav';
import { SPOT_NAME, addressText, photosAt, stepTiles } from '../rules';
import { useStore } from '../store';
import { C } from '../theme';
import type { Magnet, Material, PointFinding, PointId } from '../types';
import { Btn, Chip, Row, Screen, T } from '../ui/parts';

const MATERIALS: Material[] = ['Copper', 'Lead', 'Galvanized', 'Plastic', 'Other', "Can't tell"];
const MAGNET: Magnet[] = ['Sticks', "Doesn't stick", 'Not checked'];

const HINT: Record<PointId, string> = {
  public: 'Wide photo, then close-up. House at top.',
  private: 'Wide photo, then close-up. House at top.',
  meter: 'Pipe just before the meter, wide then close-up.',
  main: 'Connection at the main, wide then close-up.',
};

export function PointStep({ id, spot }: { id: string; spot: PointId }) {
  const { st, update } = useStore();
  const { go, back } = useNav();
  const a = st.addresses.find((x) => x.id === id);
  if (!a) return null;
  const f: PointFinding = st.inspections[id]?.findings[spot] ?? {};
  const n = photosAt(st, id, spot).length;
  const curb = spot === 'public' || spot === 'private';
  const stepNo = stepTiles(st, id).find((t) => t.spot === spot)?.n ?? 0;

  const set = (patch: Partial<PointFinding>) =>
    update((d) => {
      const ins = (d.inspections[id] ??= { findings: {}, skips: {} });
      ins.startedAt ??= new Date().toISOString();
      ins.findings[spot] = { ...ins.findings[spot], ...patch };
    });

  const inches = f.inchesPastFitting;
  return (
    <Screen
      title={SPOT_NAME[spot]}
      phase="inspection"
      step={`Step ${stepNo} of 6`}
      footer={<Btn kind="primary" label="Done, back to address" onPress={back} />}
    >
      <T size={16} color={C.soft} style={{ marginTop: -8 }}>{`${addressText(a)} · ${HINT[spot]}`}</T>
      <Btn icon="cam" label={n ? `Take photos (${n} so far)` : 'Take photos'} onPress={() => go({ name: 'camera', id, spot })} />

      <T b size={17}>Material you see</T>
      <Row gap={8}>
        {MATERIALS.map((m) => (
          <Chip key={m} label={m} on={f.material === m} onPress={() => set({ material: m })} style={{ width: '31.8%' }} />
        ))}
      </Row>

      {curb ? (
        <>
          <T b size={17}>Magnet</T>
          <Row gap={8}>
            {MAGNET.map((m) => (
              <Chip key={m} label={m} on={f.magnet === m} onPress={() => set({ magnet: m })} style={{ flex: 1 }} />
            ))}
          </Row>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <T b size={17} style={{ flex: 1 }}>Inches past fitting</T>
            <Row gap={8} style={{ alignItems: 'center', flexWrap: 'nowrap' }}>
              <Btn small label="−" onPress={() => set({ inchesPastFitting: Math.max(0, (inches ?? 20) - 2) })} style={{ width: 56 }} />
              <T b size={22} color={inches !== undefined && inches < 18 ? C.red : C.ink} style={{ width: 54, textAlign: 'center' }}>
                {inches === undefined ? '–' : `${inches}"`}
              </T>
              <Btn small label="+" onPress={() => set({ inchesPastFitting: (inches ?? 16) + 2 })} style={{ width: 56 }} />
            </Row>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <T b size={17} style={{ flex: 1 }}>Splice seen?</T>
            <Chip label="Yes" on={f.spliceSeen === true} onPress={() => set({ spliceSeen: true })} style={{ width: 84 }} />
            <Chip label="No" on={f.spliceSeen === false} onPress={() => set({ spliceSeen: false })} style={{ width: 84 }} />
          </View>
        </>
      ) : null}
    </Screen>
  );
}
