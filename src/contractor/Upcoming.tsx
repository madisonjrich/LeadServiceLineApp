// Materials for upcoming replacements, built ONLY from the contractor's own
// findings (labelled as theirs). The firm's records are never used here.
import { View } from 'react-native';
import { addressText, upcomingMaterials } from '../rules';
import { useStore } from '../store';
import { C } from '../theme';
import { Screen, T } from '../ui/parts';

export function Upcoming() {
  const { st } = useStore();
  const { rows, bySize } = upcomingMaterials(st);
  return (
    <Screen title="Upcoming materials" phase="replacement" scroll>
      <T size={16} color={C.soft} style={{ marginTop: -8 }}>From your crew's findings only.</T>
      <T b size={18}>Lines to replace, by size</T>
      {Object.entries(bySize).map(([size, n]) => (
        <T key={size} size={18}>{`${size}: ${n}`}</T>
      ))}
      <T b size={18} style={{ marginTop: 8 }}>Addresses</T>
      {rows.map(({ address, work }) => (
        <View key={address.id} style={{ borderBottomWidth: 1, borderColor: C.faint, paddingVertical: 8 }}>
          <T b size={18}>{addressText(address)}</T>
          <T size={15} color={C.soft}>{`Public ${work.publicMaterial ?? '?'} · Private ${work.privateMaterial ?? '?'} · ${work.size ?? 'size?'}`}</T>
        </View>
      ))}
    </Screen>
  );
}
