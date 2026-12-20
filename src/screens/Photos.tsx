// All photos for one address. Tap one to see its stamp and fix its spot/label;
// the stamped copy is redrawn after every change.
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Image, Pressable, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { useNav } from '../nav';
import { keepStamped } from '../photoFiles';
import { SPOT_NAME, addressText, photosAt } from '../rules';
import { useStore } from '../store';
import { C } from '../theme';
import type { Photo, PhotoLabel, PhotoSpot } from '../types';
import { Btn, Chip, Row, Screen, T } from '../ui/parts';
import { Stamp } from '../ui/Stamp';

const SPOTS: PhotoSpot[] = ['context', 'public', 'private', 'meter', 'main'];
const SHORT: Record<PhotoSpot, string> = { context: 'Context', public: 'Public side', private: 'Private side', meter: 'Meter', main: 'Main' };
const LABELS: PhotoLabel[] = ['Wide', 'Close-up', 'Other'];

export function Photos({ id }: { id: string }) {
  const { st, update } = useStore();
  const { go } = useNav();
  const a = st.addresses.find((x) => x.id === id);
  const list = photosAt(st, id);
  const [sel, setSel] = useState<string | undefined>(list.find((p) => !p.label || !p.spot)?.id ?? list[0]?.id);
  const [dirty, setDirty] = useState(0);
  const ref = useRef<ComponentRef<typeof View>>(null);
  const cur = list.find((p) => p.id === sel);

  useEffect(() => {
    if (!dirty || !cur) return;
    const t = setTimeout(async () => {
      try {
        const tmp = await captureRef(ref, { format: 'jpg', quality: 0.9 });
        const uri = await keepStamped(tmp, cur.id);
        update((d) => {
          const ph = d.photos.find((x) => x.id === cur.id);
          if (ph) ph.stampedUri = uri + '#' + Date.now(); // new key so the thumbnail refreshes
        }, false);
      } catch {
        // keep the old stamp; original is safe
      }
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dirty]);

  const setP = (patch: Partial<Photo>) => {
    if (!cur) return;
    update((d) => {
      const ph = d.photos.find((x) => x.id === cur.id);
      if (ph) Object.assign(ph, patch);
    });
    setDirty((n) => n + 1);
  };

  return (
    <Screen title={`Photos (${list.length})`} scroll footer={<Btn icon="cam" label="Take more" onPress={() => go({ name: 'camera', id })} />}>
      <T size={16} color={C.soft} style={{ marginTop: -8 }}>{a ? addressText(a) : ''}</T>
      {list.length === 0 ? <T size={18}>No photos yet.</T> : null}
      <Row gap={8}>
        {list.map((p) => (
          <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={`Photo ${p.hash}`} onPress={() => setSel(p.id)} style={{ borderWidth: 3, borderColor: p.id === sel ? C.blue : !p.label || !p.spot ? C.red : C.faint, borderRadius: 8, overflow: 'hidden' }}>
            <Image source={{ uri: p.stampedUri ?? p.originalUri }} style={{ width: 104, height: 84 }} />
          </Pressable>
        ))}
      </Row>
      {cur ? (
        <View style={{ gap: 10 }}>
          <Stamp ref={ref} photo={cur} address={a} person={st.person} width={358} aspect={4 / 3} />
          <T b size={17}>Spot</T>
          <Row gap={6}>
            {SPOTS.map((s) => (
              <Chip key={s} label={SHORT[s]} on={cur.spot === s} onPress={() => setP({ spot: s })} style={{ flexGrow: 1 }} />
            ))}
          </Row>
          <T b size={17}>Label</T>
          <Row gap={8}>
            {LABELS.map((l) => (
              <Chip key={l} label={l} on={cur.label === l} onPress={() => setP({ label: l })} style={{ flex: 1 }} />
            ))}
          </Row>
          <T size={14} color={C.soft}>{cur.spot ? SPOT_NAME[cur.spot] : 'No spot yet'}</T>
        </View>
      ) : null}
    </Screen>
  );
}
