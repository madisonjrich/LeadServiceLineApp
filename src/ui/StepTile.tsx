// One step tile on an address home: number, name, short status, and a mark
// (tick = done, warning = needs a look, thick border = do this next).
import { Pressable, View } from 'react-native';
import type { TileState } from '../rules';
import { C } from '../theme';
import { Icon } from './Icon';
import { T } from './parts';

export function StepTile({ n, title, sub, state, onPress, tone = C.blue, wash = C.blueWash }: { n: number; title: string; sub: string; state: TileState; onPress: () => void; tone?: string; wash?: string }) {
  const next = state === 'next';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Step ${n}, ${title}, ${state === 'done' ? 'done' : state === 'warn' ? 'check' : sub}`}
      onPress={onPress}
      style={({ pressed }) => ({
        width: '47%',
        flexGrow: 1,
        minHeight: 112,
        padding: 12,
        gap: 4,
        borderRadius: 14,
        borderWidth: next ? 4 : 2,
        borderColor: next ? tone : state === 'warn' ? C.red : C.faint,
        backgroundColor: next ? wash : C.bg,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T b size={20} color={C.soft}>{String(n)}</T>
        {state === 'done' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
            <Icon name="check" size={22} color={C.green} stroke={3} />
            <T b size={15} color={C.green}>Done</T>
          </View>
        ) : state === 'warn' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Icon name="warn" size={20} color={C.red} />
            <T b size={15} color={C.red}>Check</T>
          </View>
        ) : next ? (
          <T b size={15} color={tone}>Next</T>
        ) : null}
      </View>
      <T b size={18} lines={2}>{title}</T>
      <T size={15} color={C.soft} lines={2}>{sub}</T>
    </Pressable>
  );
}
