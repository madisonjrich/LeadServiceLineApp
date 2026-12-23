// Contractor address home (4 steps) and the step screens.
import { View } from 'react-native';
import { useNav } from '../nav';
import { addressText, type TileState } from '../rules';
import { useStore } from '../store';
import { C } from '../theme';
import type { ContractorWork, Material } from '../types';
import { Btn, Chip, Row, Screen, Stepper, T } from '../ui/parts';
import { StepTile } from '../ui/StepTile';

type StepId = 'arrived' | 'material' | 'qty' | 'done';
const NAMES: Record<StepId, [string, string]> = {
  arrived: ['Arrived on site', 'Check address and curb box'],
  material: ['Material found', 'Public and private side'],
  qty: ['Quantities', 'Feet of copper'],
  done: ['Done for today', 'Send to inspector'],
};

function stepDone(w: ContractorWork, s: StepId) {
  if (s === 'arrived') return !!w.arrived?.addressOk && !!w.arrived.curbBoxOk;
  if (s === 'material') return !!w.publicMaterial && !!w.privateMaterial;
  if (s === 'qty') return w.copperPublicLF !== undefined || w.copperPrivateLF !== undefined;
  return !!w.doneAt;
}

export function ContractorAddress({ id }: { id: string }) {
  const { st } = useStore();
  const { go } = useNav();
  const a = st.addresses.find((x) => x.id === id);
  if (!a) return null;
  const w = st.contractor[id] ?? {};
  const steps: StepId[] = ['arrived', 'material', 'qty', 'done'];
  const nextIdx = Math.max(0, steps.findIndex((s) => !stepDone(w, s)));
  return (
    <Screen title={addressText(a)} phase="replacement" step={w.doneAt ? 'Done' : `Contractor · Step ${nextIdx + 1} of 4`}>
      <T size={16} color={C.soft} style={{ marginTop: -8 }}>{`${a.serviceId} · Crew 2`}</T>
      <T b size={18}>{w.doneAt ? 'Sent to the inspector.' : `Next: ${NAMES[steps[nextIdx]][0].toLowerCase()}.`}</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' }}>
        {steps.map((s, i) => {
          const state: TileState = stepDone(w, s) ? 'done' : i === nextIdx ? 'next' : 'todo';
          return <StepTile key={s} n={i + 1} title={NAMES[s][0]} sub={NAMES[s][1]} state={state} tone={C.orange} wash={C.orangeWash} onPress={() => go({ name: 'cStep', id, step: s })} />;
        })}
      </View>
    </Screen>
  );
}

const MATS: Material[] = ['Copper', 'Lead', 'Galvanized', 'Plastic', 'Other', "Can't tell"];
const SIZES = ['3/4 in.', '1 in.', '1-1/2 in.', '2 in.'];

export function ContractorStep({ id, step }: { id: string; step: StepId }) {
  const { st, update } = useStore();
  const { back } = useNav();
  const w = st.contractor[id] ?? {};
  const set = (patch: Partial<ContractorWork>) => update((d) => { d.contractor[id] = { ...d.contractor[id], ...patch }; });
  const a = st.addresses.find((x) => x.id === id);
  const n = ['arrived', 'material', 'qty', 'done'].indexOf(step) + 1;
  return (
    <Screen title={NAMES[step][0]} phase="replacement" step={`Contractor · Step ${n} of 4`} footer={<Btn kind="orange" label="Done, back to address" onPress={back} />}>
      <T size={16} color={C.soft} style={{ marginTop: -8 }}>{a ? addressText(a) : ''}</T>
      {step === 'arrived' ? (
        <>
          <T size={18}>You are responsible for digging at the right house.</T>
          <Chip tone="orange" label="Address matches the house" on={!!w.arrived?.addressOk} onPress={() => set({ arrived: { addressOk: !w.arrived?.addressOk, curbBoxOk: !!w.arrived?.curbBoxOk, at: new Date().toISOString() } })} />
          <Chip tone="orange" label="Curb box found and matches" on={!!w.arrived?.curbBoxOk} onPress={() => set({ arrived: { addressOk: !!w.arrived?.addressOk, curbBoxOk: !w.arrived?.curbBoxOk, at: new Date().toISOString() } })} />
        </>
      ) : null}
      {step === 'material' ? (
        <>
          {(['publicMaterial', 'privateMaterial'] as const).map((k) => (
            <View key={k} style={{ gap: 8 }}>
              <T b size={17}>{k === 'publicMaterial' ? 'Public side' : 'Private side'}</T>
              <Row gap={8}>
                {MATS.map((m) => (
                  <Chip key={m} tone="orange" label={m} on={w[k] === m} onPress={() => set({ [k]: m })} style={{ width: '31.8%' }} />
                ))}
              </Row>
            </View>
          ))}
          <T b size={17}>Size</T>
          <Row gap={8}>
            {SIZES.map((s) => (
              <Chip key={s} tone="orange" label={s} on={w.size === s} onPress={() => set({ size: s })} style={{ flex: 1 }} />
            ))}
          </Row>
        </>
      ) : null}
      {step === 'qty' ? (
        <>
          <T size={17} color={C.soft}>Your own count. The inspector keeps a separate one.</T>
          {(
            [
              ['copperPublicLF', 'Copper, public side'],
              ['copperPrivateLF', 'Copper, private side'],
            ] as const
          ).map(([k, name]) => (
            <View key={k} style={{ gap: 6 }}>
              <T b size={17}>{name}</T>
              <Stepper value={w[k] ?? 0} unit="LF" onChange={(v) => set({ [k]: v })} />
            </View>
          ))}
        </>
      ) : null}
      {step === 'done' ? (
        <>
          <T size={18}>{w.doneAt ? 'Sent. You can still change it until the inspector signs today’s report.' : 'Send your findings and quantities to the inspector.'}</T>
          <Btn kind="orange" label={w.doneAt ? 'Undo send' : 'Send to inspector'} onPress={() => set({ doneAt: w.doneAt ? undefined : new Date().toISOString() })} />
        </>
      ) : null}
    </Screen>
  );
}
