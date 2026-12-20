// Big home-screen tile (look #1: white, slate border, blue for the main one).
import { Pressable, View } from 'react-native';
import { C, S } from '../theme';
import { Icon, type IconName } from './Icon';
import { T } from './parts';

export function Tile({ icon, title, sub, onPress, primary, tone = C.blue, wide, testID }: { icon: IconName; title: string; sub?: string; onPress: () => void; primary?: boolean; tone?: string; wide?: boolean; testID?: string }) {
  const fg = primary ? '#fff' : C.ink;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        width: wide || primary ? '100%' : '47%',
        flexGrow: 1,
        minHeight: primary ? 130 : 160,
        padding: 18,
        gap: 10,
        justifyContent: 'center',
        borderWidth: 2,
        borderRadius: S.radius,
        borderColor: primary ? tone : C.line,
        backgroundColor: primary ? tone : C.bg,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <Icon name={icon} size={42} color={fg} />
      <View>
        <T b size={23} color={fg}>{title}</T>
        {sub ? <T size={16} color={primary ? '#fff' : C.soft}>{sub}</T> : null}
      </View>
    </Pressable>
  );
}
