// The "self-describing photo": the picture with a black data band under it.
// Whoever finds this photo, filed anywhere, can read where, what and when.
import { forwardRef, type ComponentRef } from 'react';
import { Image, View } from 'react-native';
import { SPOT_NAME, addressText } from '../rules';
import type { Address, Photo } from '../types';
import { T } from './parts';

export function stampLines(p: Photo, a: Address | undefined, person: string): string[] {
  const when = new Date(p.takenAt);
  const gps = p.lat !== undefined && p.lon !== undefined ? `${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}${p.accuracyM ? ` ±${Math.round(p.accuracyM)} m` : ''}` : 'No GPS fix';
  return [
    a ? `${addressText(a)} · ${a.serviceId} · Demo Village` : 'Address not picked',
    `${p.spot ? SPOT_NAME[p.spot] : 'No spot'}${p.label ? ' · ' + p.label : ''} · Inspection`,
    `${gps} · ${when.toLocaleDateString()} ${when.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`,
    `${person} · Photo ${p.hash ?? '…'} · DEMO`,
  ];
}

interface Props {
  photo: Photo;
  address: Address | undefined;
  person: string;
  width: number;
  aspect: number; // width / height of the picture
}

export const Stamp = forwardRef<ComponentRef<typeof View>, Props>(function Stamp({ photo, address, person, width, aspect }, ref) {
  const lines = stampLines(photo, address, person);
  return (
    <View ref={ref} collapsable={false} style={{ width, backgroundColor: '#000' }}>
      <Image source={{ uri: photo.originalUri }} style={{ width, height: width / aspect }} resizeMode="cover" />
      <View style={{ paddingHorizontal: 8, paddingVertical: 6 }}>
        {lines.map((l, i) => (
          <T key={i} b={i === 0} size={i === 0 ? 13 : 11} color="#fff" lines={1}>{l}</T>
        ))}
      </View>
    </View>
  );
});
