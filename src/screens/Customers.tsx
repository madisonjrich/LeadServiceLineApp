// Customers: tick addresses on a street, then one tap logs the action for each
// (still saved as one dated entry per address). With an id: one address's log.
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { CUSTOMER_ACTIONS } from '../demoData';
import { addressText } from '../rules';
import { newId, useStore } from '../store';
import { C, S } from '../theme';
import type { AppState, CustomerEntry } from '../types';
import { Icon } from '../ui/Icon';
import { Btn, Chip, Row, Screen, T } from '../ui/parts';

export function customerSummary(st: AppState, addressId: string): string {
  const mine = st.customers.filter((c) => c.addressId === addressId);
  if (mine.length === 0) return 'No letter yet';
  const refused = mine.filter((c) => c.action === 'Access refused').length;
  const latest = [...new Set(mine.map((c) => c.action).reverse())].filter((x) => x !== 'Access refused').slice(0, 2);
  return [...latest, refused ? `Access refused (${refused} ${refused > 1 ? 'tries' : 'try'})` : ''].filter(Boolean).join(' · ');
}

function useLog() {
  const { st, update } = useStore();
  return (ids: string[], action: string) =>
    update((d) => {
      const at = new Date().toISOString();
      for (const addressId of ids) d.customers.push({ id: newId(), addressId, action, at, by: st.person } satisfies CustomerEntry);
    });
}

export function Customers({ id }: { id?: string }) {
  return id ? <OneAddress id={id} /> : <Bulk />;
}

function Bulk() {
  const { st } = useStore();
  const log = useLog();
  const streets = [...new Set(st.addresses.map((a) => a.street))];
  const [street, setStreet] = useState(streets[1] ?? streets[0]);
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState('');
  const rows = st.addresses.filter((a) => a.street === street).sort((x, y) => x.number - y.number);
  const ids = rows.filter((a) => picked[a.id]).map((a) => a.id);

  return (
    <Screen fixed
      title="Customers"
      footer={
        <>
          <T b size={17}>{done || (ids.length ? `${ids.length} address${ids.length > 1 ? 'es' : ''} selected` : 'Tick addresses, then pick an action.')}</T>
          <Row gap={8}>
            {CUSTOMER_ACTIONS.slice(0, 4).map((act) => (
              <Btn
                key={act}
                small
                disabled={!ids.length}
                label={act}
                onPress={() => {
                  log(ids, act);
                  setDone(`Logged "${act}" for ${ids.length} address${ids.length > 1 ? 'es' : ''}.`);
                  setPicked({});
                }}
                style={{ width: '48.6%' }}
              />
            ))}
          </Row>
        </>
      }
    >
      <Row gap={8}>
        {streets.map((s) => (
          <Chip key={s} label={s} on={s === street} onPress={() => { setStreet(s); setPicked({}); setDone(''); }} style={{ flexGrow: 1 }} />
        ))}
      </Row>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 8 }}>
        {rows.map((a) => {
          const on = !!picked[a.id];
          return (
            <Pressable
              key={a.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              onPress={() => { setPicked({ ...picked, [a.id]: !on }); setDone(''); }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, padding: 10, borderWidth: 2, borderColor: on ? C.blue : C.faint, borderRadius: S.radius }}
            >
              <View style={{ width: 34, height: 34, borderRadius: 6, borderWidth: 2, borderColor: C.ink, backgroundColor: on ? C.ink : C.bg, alignItems: 'center', justifyContent: 'center' }}>
                {on ? <Icon name="check" size={24} color="#fff" stroke={3} /> : null}
              </View>
              <View style={{ flex: 1 }}>
                <T b size={19}>{addressText(a)}</T>
                <T size={15} color={C.soft}>{customerSummary(st, a.id)}</T>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

function OneAddress({ id }: { id: string }) {
  const { st } = useStore();
  const log = useLog();
  const a = st.addresses.find((x) => x.id === id);
  const mine = st.customers.filter((c) => c.addressId === id).reverse();
  return (
    <Screen title={a ? addressText(a) : 'Customer'} scroll>
      <T b size={17}>Log what happened</T>
      <Row gap={8}>
        {CUSTOMER_ACTIONS.map((act) => (
          <Btn key={act} small label={act} onPress={() => log([id], act)} style={{ width: '48.6%' }} />
        ))}
      </Row>
      <T b size={17}>History</T>
      {mine.length === 0 ? <T color={C.soft}>Nothing logged yet.</T> : null}
      {mine.map((c) => (
        <View key={c.id} style={{ borderBottomWidth: 1, borderColor: C.faint, paddingVertical: 8 }}>
          <T b size={17}>{c.action}</T>
          <T size={15} color={C.soft}>{`${new Date(c.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} · ${c.by}`}</T>
        </View>
      ))}
    </Screen>
  );
}
