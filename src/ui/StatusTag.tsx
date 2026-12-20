// Small coloured tag for an address status. Colour always paired with a word.
import { View } from 'react-native';
import type { Status } from '../rules';
import { C } from '../theme';
import { T } from './parts';

const LOOK: Record<Status, [string, string]> = {
  'Not started': [C.wash, C.ink],
  'In progress': [C.blueWash, '#0A3D80'],
  'Needs return': [C.redWash, C.red],
  Done: [C.greenWash, C.green],
  'Closed with exception': [C.amberWash, C.amber],
};

export function StatusTag({ s }: { s: Status }) {
  const [bg, fg] = LOOK[s];
  return (
    <View style={{ backgroundColor: bg, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' }}>
      <T b size={15} color={fg}>{s === 'Closed with exception' ? 'Closed, exception' : s}</T>
    </View>
  );
}
