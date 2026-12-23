// Inspector home: five big tiles (look #1, "Clean").
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNav } from '../nav';
import { useStore } from '../store';
import { C, S } from '../theme';
import { T, Unsent } from '../ui/parts';
import { Tile } from '../ui/Tile';

export function Home() {
  const { go } = useNav();
  const { st } = useStore();
  const ins = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: ins.top + 16, paddingBottom: Math.max(ins.bottom, 12), paddingHorizontal: S.pad, gap: 14 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <T b size={16}>Demo Village</T>
          <T size={15} color={C.soft}>Inspection contract 1</T>
        </View>
        <Unsent />
      </View>
      <T b size={34}>Home</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' }}>
        <Tile testID="tile-new" primary icon="plus" title="New inspection" sub="Nearest addresses first" onPress={() => go({ name: 'addresses', pick: 'inspect' })} />
        <Tile icon="list" title="Address list" onPress={() => go({ name: 'addresses' })} />
        <Tile icon="users" title="Customers" onPress={() => go({ name: 'customers' })} />
        <Tile icon="cam" title="Camera" onPress={() => go({ name: 'camera' })} />
        <Tile icon="doc" title="Daily report" onPress={() => go({ name: 'report' })} />
      </View>
      <View style={{ marginTop: 'auto', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T size={15} color={C.soft}>{`Signed in: ${st.person}`}</T>
        <Pressable accessibilityRole="button" onPress={() => go({ name: 'switch' })} style={{ minHeight: 48, justifyContent: 'center', paddingLeft: 16 }}>
          <T b size={16} color={C.blue}>Switch job</T>
        </Pressable>
      </View>
    </View>
  );
}
