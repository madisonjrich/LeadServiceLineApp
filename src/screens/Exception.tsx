// Close with exception: the inspector's reason alone closes it (no PE step).
// Material stays unknown unless verified; the record can be reopened.
import { useState } from 'react';
import { TextInput } from 'react-native';
import { EXCEPTION_REASONS } from '../demoData';
import { useNav } from '../nav';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Btn, Chip, Row, Screen, T } from '../ui/parts';

export function Exception({ id }: { id: string }) {
  const { update } = useStore();
  const { reset, go } = useNav();
  const [reason, setReason] = useState<string>();
  const [note, setNote] = useState('');
  return (
    <Screen
      title="Close with exception"
      phase="inspection"
      footer={
        <Btn
          kind="primary"
          disabled={!reason}
          label="Close this address"
          onPress={() => {
            update((d) => {
              const ins = (d.inspections[id] ??= { findings: {}, skips: {} });
              ins.exception = { reason: reason ?? 'Other', note, at: new Date().toISOString() };
            });
            reset({ name: 'home' });
            go({ name: 'address', id });
          }}
        />
      }
    >
      <T b size={18}>Why can't this one be finished?</T>
      <Row gap={8}>
        {EXCEPTION_REASONS.map((r) => (
          <Chip key={r} label={r} on={reason === r} onPress={() => setReason(r)} style={{ flexGrow: 1 }} />
        ))}
      </Row>
      <T b size={18}>Note (optional)</T>
      <TextInput
        value={note}
        onChangeText={setNote}
        multiline
        placeholder="Type or use the mic on the keyboard"
        placeholderTextColor={C.soft}
        style={{ minHeight: 110, borderWidth: 2, borderColor: C.line, borderRadius: 12, padding: 12, fontSize: 18, fontFamily: F.reg, color: C.ink, textAlignVertical: 'top' }}
      />
    </Screen>
  );
}
