// Address list: nearest first, A to Z, or open only, with a search box.
import { useMemo, useState } from 'react';
import { FlatList, Pressable, TextInput, View } from 'react-native';
import { useHere } from '../location';
import { useNav } from '../nav';
import { addressStatus, addressText, distanceM, distanceText, isOpen, restorationOf } from '../rules';
import { useStore } from '../store';
import { C, F, S } from '../theme';
import { Chip, Row, Screen, T } from '../ui/parts';
import { StatusTag } from '../ui/StatusTag';

type Sort = 'near' | 'az' | 'open' | 'restore';

export function AddressList({ pick }: { pick?: 'inspect' }) {
  const { st } = useStore();
  const { go } = useNav();
  const here = useHere();
  const [sort, setSort] = useState<Sort>(pick ? 'open' : 'near');
  const [q, setQ] = useState('');

  const rows = useMemo(() => {
    let list = st.addresses.map((a) => ({ a, s: addressStatus(st, a), d: distanceM(a, here), r: restorationOf(st, a.id) }));
    const qq = q.trim().toLowerCase();
    if (qq) list = list.filter((r) => (addressText(r.a) + ' ' + r.a.serviceId).toLowerCase().includes(qq));
    if (sort === 'open') list = list.filter((r) => isOpen(r.s));
    if (sort === 'restore') list = list.filter((r) => r.r.length > 0);
    if (sort === 'az') list.sort((x, y) => x.a.street.localeCompare(y.a.street) || x.a.number - y.a.number);
    else list.sort((x, y) => x.d - y.d);
    return list;
  }, [st, here, sort, q]);

  return (
    <Screen fixed title={pick ? 'Pick an address' : 'Address list'}>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Search address or service ID"
        placeholderTextColor={C.soft}
        style={{ minHeight: 56, borderWidth: 2, borderColor: C.line, borderRadius: 12, paddingHorizontal: 14, fontSize: 18, fontFamily: F.reg, color: C.ink }}
      />
      <Row>
        <Chip label="Nearest" on={sort === 'near'} onPress={() => setSort('near')} style={{ flex: 1 }} />
        <Chip label="A to Z" on={sort === 'az'} onPress={() => setSort('az')} style={{ flex: 1 }} />
        <Chip label="Open only" on={sort === 'open'} onPress={() => setSort('open')} style={{ flex: 1.2 }} />
        <Chip label="Needs restoration" on={sort === 'restore'} onPress={() => setSort('restore')} style={{ width: '100%' }} />
      </Row>
      <FlatList
        style={{ flex: 1 }}
        data={rows}
        keyExtractor={(r) => r.a.id}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={<T color={C.soft}>No addresses match.</T>}
        renderItem={({ item: r }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => go({ name: st.role === 'contractor' ? 'cAddress' : 'address', id: r.a.id })}
            style={({ pressed }) => ({ minHeight: 76, padding: 14, borderWidth: 2, borderColor: C.faint, borderRadius: S.radius, gap: 6, opacity: pressed ? 0.75 : 1 })}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <T b size={21}>{addressText(r.a)}</T>
              <T b size={17} color={C.soft}>{distanceText(r.d)}</T>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <StatusTag s={r.s} />
              <T size={15} color={C.soft}>{r.a.serviceId}</T>
            </View>
            {r.r.length ? <T b size={15} color={C.amber}>{`Restore: ${r.r.join(', ')}`}</T> : null}
          </Pressable>
        )}
      />
    </Screen>
  );
}
