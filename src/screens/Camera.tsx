// Camera: pick the address (if not already known), shoot, then an optional
// one-tap label. Each photo is saved twice: original + stamped copy.
import { CameraView, useCameraPermissions, type CameraOrientation } from 'expo-camera';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import { getFix, useHere, type Fix } from '../location';
import { useNav } from '../nav';
import { keepOriginal, keepStamped } from '../photoFiles';
import { SPOT_NAME, addressText, distanceM } from '../rules';
import { newId, useStore } from '../store';
import { C } from '../theme';
import type { Photo, PhotoLabel, PhotoSpot } from '../types';
import { Icon } from '../ui/Icon';
import { Btn, Chip, Row, Screen, T } from '../ui/parts';
import { Stamp } from '../ui/Stamp';

const LABELS: PhotoLabel[] = ['Wide', 'Close-up', 'Other'];
const SPOTS: PhotoSpot[] = ['context', 'public', 'private', 'meter', 'main'];

// Turn the on-screen hints so they read upright when the phone is sideways.
// Not yet checked on a real iPhone: if the HOME arrow points the wrong way, swap these.
const TURN: Record<CameraOrientation, string> = { portrait: '0deg', portraitUpsideDown: '180deg', landscapeLeft: '90deg', landscapeRight: '-90deg' };

export function Camera({ id: startId, spot: startSpot }: { id?: string; spot?: PhotoSpot }) {
  const { st, update } = useStore();
  const { back } = useNav();
  const here = useHere();
  const ins = useSafeAreaInsets();
  const [perm, ask] = useCameraPermissions();
  const [id, setId] = useState(startId);
  const [spot, setSpot] = useState<PhotoSpot | undefined>(startSpot);
  const [orient, setOrient] = useState<CameraOrientation>('portrait');
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState<{ photo: Photo; aspect: number } | null>(null);
  const cam = useRef<CameraView>(null);
  const stampRef = useRef<ComponentRef<typeof View>>(null);
  const fix = useRef<Fix | undefined>(undefined);

  useEffect(() => {
    getFix().then((f) => (fix.current = f));
  }, []);

  const address = st.addresses.find((a) => a.id === id);

  if (!id) {
    const near = [...st.addresses].sort((x, y) => distanceM(x, here) - distanceM(y, here)).slice(0, 5);
    return (
      <Screen title="Which address?">
        <T size={17} color={C.soft}>Every photo is stamped with its address.</T>
        {near.map((a) => (
          <Btn key={a.id} label={addressText(a)} onPress={() => setId(a.id)} />
        ))}
      </Screen>
    );
  }

  if (!perm?.granted) {
    return (
      <Screen title="Camera">
        <T size={18}>The app needs the camera to take inspection photos.</T>
        <Btn kind="primary" label="Allow camera" onPress={ask} />
      </Screen>
    );
  }

  async function shoot() {
    if (!cam.current || busy || !id) return;
    setBusy(true);
    try {
      const pic = await cam.current.takePictureAsync({ quality: 0.9 });
      const pid = newId();
      const f = fix.current ?? (await getFix());
      const kept = await keepOriginal(pic.uri, pid);
      const photo: Photo = { id: pid, addressId: id, spot, takenAt: new Date().toISOString(), lat: f?.lat, lon: f?.lon, accuracyM: f?.accuracyM, originalUri: kept.uri, hash: kept.hash };
      update((d) => {
        d.photos.push(photo);
        const i = (d.inspections[id] ??= { findings: {}, skips: {} });
        i.startedAt ??= photo.takenAt;
      });
      setReview({ photo, aspect: pic.width && pic.height ? pic.width / pic.height : 4 / 3 });
      getFix().then((g) => (fix.current = g));
    } finally {
      setBusy(false);
    }
  }

  /** Burn the band into a copy, then leave review. */
  async function finish(after: 'again' | 'done') {
    if (!review) return;
    const p = review.photo;
    try {
      const tmp = await captureRef(stampRef, { format: 'jpg', quality: 0.9 });
      const uri = await keepStamped(tmp, p.id);
      update((d) => {
        const ph = d.photos.find((x) => x.id === p.id);
        if (ph) ph.stampedUri = uri;
      }, false);
    } catch {
      // Stamping failed: the original is still kept; Photos screen can re-stamp.
    }
    setReview(null);
    if (after === 'done') back();
  }

  if (review) {
    const cur = st.photos.find((x) => x.id === review.photo.id) ?? review.photo;
    const setP = (patch: Partial<Photo>) =>
      update((d) => {
        const ph = d.photos.find((x) => x.id === cur.id);
        if (ph) Object.assign(ph, patch);
      }, false);
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: ins.top + 12, paddingBottom: Math.max(ins.bottom, 12), paddingHorizontal: 12, gap: 10 }}>
        <T b size={20}>Photo saved. Label it? (optional)</T>
        <View style={{ alignItems: 'center' }}>
          <Stamp ref={stampRef} photo={cur} address={address} person={st.person} width={366} aspect={review.aspect} />
        </View>
        {review.aspect < 1 ? <T b size={16} color={C.red}>Taken upright. Sideways is better.</T> : null}
        {!startSpot ? (
          <Row gap={6}>
            {SPOTS.map((s) => (
              <Chip key={s} label={SPOT_NAME[s].replace(' (street to house)', '').replace('Curb box, ', '')} on={cur.spot === s} onPress={() => { setSpot(s); setP({ spot: s }); }} style={{ flexGrow: 1 }} />
            ))}
          </Row>
        ) : null}
        <Row gap={8}>
          {LABELS.map((l) => (
            <Chip key={l} label={l} on={cur.label === l} onPress={() => setP({ label: cur.label === l ? undefined : l })} style={{ flex: 1 }} />
          ))}
        </Row>
        <Row style={{ marginTop: 'auto', flexWrap: 'nowrap' }}>
          <Btn label="Next photo" icon="cam" onPress={() => finish('again')} style={{ flex: 1 }} />
          <Btn kind="primary" label="Done" onPress={() => finish('done')} style={{ flex: 1 }} />
        </Row>
      </View>
    );
  }

  const turn = TURN[orient];
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView
        ref={cam}
        style={{ flex: 1 }}
        facing="back"
        responsiveOrientationWhenOrientationLocked
        onResponsiveOrientationChanged={(e) => setOrient(e.orientation)}
      />
      <View pointerEvents="none" style={{ position: 'absolute', top: ins.top + 70, left: 0, right: 0, alignItems: 'center' }}>
        <View style={{ transform: [{ rotate: turn }], flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(0,0,0,.6)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}>
          <Icon name="arrowUp" size={20} color="#fff" stroke={3} />
          <T b size={16} color="#fff">HOME</T>
        </View>
      </View>
      <View style={{ position: 'absolute', top: ins.top + 8, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Pressable accessibilityRole="button" onPress={back} style={{ minHeight: 52, minWidth: 90, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,.6)', borderRadius: 12 }}>
          <T b size={18} color="#fff">Close</T>
        </Pressable>
        <View style={{ backgroundColor: 'rgba(0,0,0,.6)', borderRadius: 8, padding: 8, maxWidth: 250 }}>
          <T b size={14} color="#fff" lines={1}>{address ? `${addressText(address)} · ${address.serviceId}` : ''}</T>
          <T size={13} color="#fff" lines={1}>{spot ? SPOT_NAME[spot] : 'Pick the spot after the shot'}</T>
        </View>
      </View>
      {orient === 'portrait' ? (
        <View pointerEvents="none" style={{ position: 'absolute', top: '45%', left: 30, right: 30, alignItems: 'center' }}>
          <View style={{ backgroundColor: 'rgba(0,0,0,.65)', borderRadius: 12, padding: 12 }}>
            <T b size={20} color="#fff">Turn phone sideways</T>
          </View>
        </View>
      ) : null}
      <View style={{ position: 'absolute', bottom: Math.max(ins.bottom, 16) + 10, left: 0, right: 0, alignItems: 'center' }}>
        <Pressable
          testID="shutter"
          accessibilityRole="button"
          accessibilityLabel="Take photo"
          disabled={busy}
          onPress={shoot}
          style={({ pressed }) => ({ width: 88, height: 88, borderRadius: 44, borderWidth: 6, borderColor: '#fff', backgroundColor: pressed || busy ? '#94A3B8' : '#fff', opacity: busy ? 0.6 : 1 })}
        />
      </View>
    </View>
  );
}
