// Shared building blocks: text, buttons, chips, the screen frame, the phase band.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNav } from '../nav';
import { useStore } from '../store';
import { C, F, S } from '../theme';
import { Icon, type IconName } from './Icon';

export function T({ children, b, size = 18, color = C.ink, style, lines }: { children: ReactNode; b?: boolean; size?: number; color?: string; style?: StyleProp<TextStyle>; lines?: number }) {
  return (
    <Text numberOfLines={lines} style={[{ fontFamily: b ? F.bold : F.reg, fontSize: size, color, lineHeight: Math.round(size * 1.25) }, style]}>
      {children}
    </Text>
  );
}

type Kind = 'primary' | 'plain' | 'quiet' | 'danger' | 'orange';

export function Btn({ label, onPress, kind = 'plain', icon, disabled, style, small, testID }: { label: string; onPress: () => void; kind?: Kind; icon?: IconName; disabled?: boolean; style?: StyleProp<ViewStyle>; small?: boolean; testID?: string }) {
  const fill = kind === 'primary' ? C.blue : kind === 'orange' ? C.orange : kind === 'danger' ? C.red : C.bg;
  const fg = kind === 'primary' || kind === 'orange' || kind === 'danger' ? '#fff' : C.ink;
  const border = kind === 'quiet' ? C.faint : kind === 'plain' ? C.line : fill;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        st.btn,
        { backgroundColor: fill, borderColor: border, minHeight: small ? 52 : S.tap, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={24} color={fg} /> : null}
      <T b size={small ? 17 : 19} color={fg} style={{ textAlign: 'center', flexShrink: 1 }}>
        {label}
      </T>
    </Pressable>
  );
}

/** A choice button that stays highlighted when picked. */
export function Chip({ label, on, onPress, style, tone = 'blue' }: { label: string; on: boolean; onPress: () => void; style?: StyleProp<ViewStyle>; tone?: 'blue' | 'orange' }) {
  const col = tone === 'orange' ? C.orange : C.blue;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={({ pressed }) => [st.chip, { borderColor: on ? col : C.faint, backgroundColor: on ? col : C.bg, opacity: pressed ? 0.75 : 1 }, style]}
    >
      {on ? <Icon name="check" size={20} color="#fff" stroke={3} /> : null}
      <T b size={17} color={on ? '#fff' : C.ink} style={{ textAlign: 'center' }}>
        {label}
      </T>
    </Pressable>
  );
}

/** Pill showing how many saved items are waiting to upload. */
export function Unsent() {
  const { st } = useStore();
  const { go } = useNav();
  const n = st.unsent;
  return (
    <Pressable accessibilityRole="button" onPress={() => go({ name: 'sync' })} style={st0.uns}>
      <Icon name={n ? 'up' : 'check'} size={18} color={C.ink} />
      <T b size={15}>{n ? `${n} unsent` : 'All sent'}</T>
    </Pressable>
  );
}

export type Phase = 'inspection' | 'replacement';

/**
 * Screen frame: Back button + title row, optional phase band, content, footer.
 * Steps are designed to fit one iPhone screen; on smaller phones the content
 * scrolls rather than being cut off. scroll=true marks screens meant to be long.
 */
export function Screen({ title, children, footer, phase, step, scroll, fixed, noBack, right }: { title: string; children: ReactNode; footer?: ReactNode; phase?: Phase; step?: string; scroll?: boolean; fixed?: boolean; noBack?: boolean; right?: ReactNode }) {
  const ins = useSafeAreaInsets();
  const { back } = useNav();
  const body = <View style={{ gap: S.gap, padding: S.pad, paddingTop: 12, flexGrow: 1, flex: fixed ? 1 : undefined }}>{children}</View>;
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingBottom: Math.max(ins.bottom, 12) }}>
      <View style={[st0.top, { paddingTop: ins.top + 10 }]}>
        {noBack ? (
          <View />
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={back} style={st0.back}>
            <Icon name="back" size={26} color={C.ink} stroke={2.6} />
            <T b size={18}>Back</T>
          </Pressable>
        )}
        {right ?? <Unsent />}
      </View>
      {phase ? <PhaseBand phase={phase} step={step} /> : null}
      <View style={{ paddingHorizontal: S.pad, paddingTop: phase ? 10 : 2 }}>
        <T b size={28} lines={2}>{title}</T>
      </View>
      {fixed ? (
        <View style={{ flex: 1 }}>{body}</View>
      ) : (
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} bounces={!!scroll} keyboardShouldPersistTaps="handled">
        {body}
      </ScrollView>
      )}
      {footer ? <View style={{ paddingHorizontal: S.pad, paddingTop: 10, gap: 10, borderTopWidth: 1, borderColor: C.wash }}>{footer}</View> : null}
    </View>
  );
}

/** Full-width colour band: blue = inspection, orange = replacement. Always icon + word. */
export function PhaseBand({ phase, step, who }: { phase: Phase; step?: string; who?: string }) {
  const col = phase === 'inspection' ? C.blue : C.orange;
  return (
    <View style={[st0.band, { backgroundColor: col }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name={phase === 'inspection' ? 'search' : 'wrench'} size={22} color="#fff" />
        <T b size={18} color="#fff">{phase === 'inspection' ? 'Inspection' : 'Replacement'}{who ? ` · ${who}` : ''}</T>
      </View>
      {step ? <T b size={16} color="#fff">{step}</T> : null}
    </View>
  );
}

/** Minus / number / plus, for counts and lengths. */
export function Stepper({ value, onChange, unit, step = 1 }: { value: number; onChange: (n: number) => void; unit?: string; step?: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Btn label="−" onPress={() => onChange(Math.max(0, value - step))} style={{ width: 64 }} />
      <T b size={24} style={{ minWidth: 70, textAlign: 'center' }}>{`${value}${unit ? ' ' + unit : ''}`}</T>
      <Btn label="+" onPress={() => onChange(value + step)} style={{ width: 64 }} />
    </View>
  );
}

export function Row({ children, gap = 10, style }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', gap, flexWrap: 'wrap' }, style]}>{children}</View>;
}

const st = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 14, borderWidth: 2, borderRadius: S.radius },
  chip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 56, paddingHorizontal: 10, borderWidth: 2, borderRadius: 12 },
});
const st0 = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: S.pad, paddingBottom: 8 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 52, paddingRight: 16 },
  uns: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 12, borderWidth: 2, borderColor: C.faint, borderRadius: 999, backgroundColor: C.wash },
  band: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: S.pad, paddingVertical: 10 },
});
