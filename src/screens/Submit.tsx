// Review and submit: the ONE place missing items are listed. Each red item is
// fixed (jumps to its step) or skipped with a one-tap reason.
import { useState } from 'react';
import { View } from 'react-native';
import { useNav } from '../nav';
import { SKIP_REASONS } from '../demoData';
import { addressText, allChecks, openChecks, type CheckItem } from '../rules';
import { useStore } from '../store';
import { C } from '../theme';
import { Icon } from '../ui/Icon';
import { Btn, Chip, Row, Screen, T } from '../ui/parts';
import { RestorationPicker } from '../ui/RestorationPicker';

export function Submit({ id }: { id: string }) {
  const { st, update } = useStore();
  const { go, back } = useNav();
  const [skipping, setSkipping] = useState<string | null>(null);
  const a = st.addresses.find((x) => x.id === id);
  if (!a) return null;
  const open = openChecks(st, id);
  const skipped = allChecks(st, id).filter((c) => st.inspections[id]?.skips[c.key]);
  const left = open.filter((c) => c.required).length;
  const others = open.filter((c) => c.spot !== 'restoration');

  const fix = (c: CheckItem) =>
    c.spot === 'restoration'
      ? undefined
      : c.spot === 'photos' ? go({ name: 'photos', id }) : c.spot === 'context' ? go({ name: 'camera', id, spot: 'context' }) : go({ name: 'point', id, spot: c.spot });

  const skip = (key: string, reason: string) => {
    update((d) => {
      const ins = (d.inspections[id] ??= { findings: {}, skips: {} });
      ins.skips[key] = reason;
    });
    setSkipping(null);
  };

  return (
    <Screen
      title="Before you submit"
      phase="inspection"
      step="Step 6 of 6"
      scroll
      footer={
        <>
          <Btn
            kind="primary"
            disabled={left > 0}
            label={left ? `Submit (${left} item${left > 1 ? 's' : ''} left)` : 'Submit'}
            onPress={() => {
              update((d) => {
                const ins = (d.inspections[id] ??= { findings: {}, skips: {} });
                ins.submittedAt = new Date().toISOString();
                const ad = d.addresses.find((x) => x.id === id);
                if (ad) delete ad.needsReturn;
              });
              back();
            }}
          />
          <Btn kind="quiet" label="Close with exception" onPress={() => go({ name: 'exception', id })} />
        </>
      }
    >
      <T size={16} color={C.soft} style={{ marginTop: -8 }}>{addressText(a)}</T>
      {open.length === 0 ? (
        <Row style={{ alignItems: 'center' }}>
          <Icon name="check" color={C.green} stroke={3} />
          <T b size={19} color={C.green}>Everything is in. Ready to submit.</T>
        </Row>
      ) : (
        <T b size={18}>{left ? 'Answer or skip each red item.' : 'Only bonus items left.'}</T>
      )}
      <RestorationPicker id={id} />
      {open.filter((c) => c.spot !== 'restoration').map((c) => (
        <View key={c.key} style={{ borderWidth: 2, borderColor: c.required ? C.red : C.faint, borderRadius: 14, padding: 12, gap: 10 }}>
          <Row style={{ alignItems: 'center', flexWrap: 'nowrap' }}>
            {c.required ? <Icon name="warn" size={22} color={C.red} /> : null}
            <T b size={17} style={{ flex: 1 }}>{c.text}</T>
          </Row>
          {skipping === c.key ? (
            <Row gap={6}>
              {SKIP_REASONS.map((r) => (
                <Chip key={r} label={r} on={false} onPress={() => skip(c.key, r)} style={{ flexGrow: 1 }} />
              ))}
            </Row>
          ) : (
            <Row>
              <Btn small label={c.spot === 'photos' ? 'Label them' : 'Fix it now'} onPress={() => fix(c)} style={{ flex: 1 }} />
              <Btn small kind="quiet" label="Skip, give reason" onPress={() => setSkipping(c.key)} style={{ flex: 1 }} />
            </Row>
          )}
        </View>
      ))}
      {skipped.map((c) => (
        <Row key={c.key} style={{ alignItems: 'center', flexWrap: 'nowrap' }}>
          <T size={15} color={C.soft} style={{ flex: 1 }}>{`${c.text}: skipped, "${st.inspections[id]?.skips[c.key]}"`}</T>
          <Btn
            small
            kind="quiet"
            label="Undo"
            onPress={() =>
              update((d) => {
                delete d.inspections[id]?.skips[c.key];
              })
            }
          />
        </Row>
      ))}
    </Screen>
  );
}
