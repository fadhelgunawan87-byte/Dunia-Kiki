import { Asset, requestPermissionsAsync } from 'expo-media-library';
import type { ComponentRef } from 'react';
import type { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

/** Save the drawing to the photo library. False when the parent said no to the permission. */
export async function saveArt(view: ComponentRef<typeof View> | null): Promise<boolean> {
  if (!view) return false;
  const perm = await requestPermissionsAsync(true);
  if (!perm.granted) return false;
  const uri = await captureRef(view, { format: 'png', quality: 1, result: 'tmpfile' });
  await Asset.create(uri);
  return true;
}
