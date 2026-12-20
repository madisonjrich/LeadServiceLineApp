// Keeps photos in the app's own folder on the phone (not the camera roll),
// so they survive until uploaded. Two files per photo: the untouched original
// and a stamped copy with the data band burned in.
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

function folder(): Directory {
  const d = new Directory(Paths.document, 'photos');
  if (!d.exists) d.create({ intermediates: true });
  return d;
}

/** Move the camera's temp file into the photo folder; return its new uri and a short fingerprint. */
export async function keepOriginal(tempUri: string, id: string): Promise<{ uri: string; hash: string }> {
  if (Platform.OS === 'web') return { uri: tempUri, hash: id.slice(-8).toUpperCase() };
  const dest = new File(folder(), `${id}-original.jpg`);
  const src = new File(tempUri);
  await src.move(dest);
  const full = await dest.digest('SHA-256');
  return { uri: dest.uri, hash: full.slice(0, 8).toUpperCase() };
}

export async function keepStamped(tempUri: string, id: string): Promise<string> {
  if (Platform.OS === 'web') return tempUri;
  const dest = new File(folder(), `${id}-stamped.jpg`);
  if (dest.exists) dest.delete();
  await new File(tempUri).move(dest);
  return dest.uri;
}

export function deleteFiles(uris: (string | undefined)[]) {
  if (Platform.OS === 'web') return;
  for (const u of uris) {
    try {
      if (u) new File(u).delete();
    } catch {
      // already gone
    }
  }
}
