// Phone GPS. The demo places its made-up addresses around wherever the phone
// was the first time it got a GPS fix, so "nearest first" works anywhere.
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { useStore } from './store';

export interface Fix {
  lat: number;
  lon: number;
  accuracyM?: number;
}

export async function getFix(): Promise<Fix | undefined> {
  try {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) return undefined;
    const last = await Location.getLastKnownPositionAsync({ maxAge: 60_000 });
    const p = last ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }));
    return { lat: p.coords.latitude, lon: p.coords.longitude, accuracyM: p.coords.accuracy ?? undefined };
  } catch {
    return undefined;
  }
}

/** Where the phone is, in metres east/north of the demo anchor. */
export function useHere() {
  const { st, update } = useStore();
  const [here, setHere] = useState({ east: 0, north: 0 });
  useEffect(() => {
    let live = true;
    getFix().then((f) => {
      if (!f || !live) return;
      if (!st.anchor.fromPhone) {
        update((d) => {
          d.anchor = { lat: f.lat, lon: f.lon, fromPhone: true };
        }, false);
        return;
      }
      const north = (f.lat - st.anchor.lat) * 111_320;
      const east = (f.lon - st.anchor.lon) * 111_320 * Math.cos((st.anchor.lat * Math.PI) / 180);
      setHere({ east, north });
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st.anchor.fromPhone]);
  return here;
}
