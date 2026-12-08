import * as Location from 'expo-location';

export async function askPosition(): Promise<{ lat: number; lng: number }> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (permission.status !== 'granted') {
    throw new Error('Non ho il permesso per la posizione. Puoi metterla a mano sulla mappa.');
  }
  try {
    const here = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Highest,
    });
    return { lat: here.coords.latitude, lng: here.coords.longitude };
  } catch {
    throw new Error('Non sono riuscito a leggere la posizione. Puoi metterla a mano sulla mappa.');
  }
}

export async function copyText(value: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function currentOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) return window.location.origin;
  return '';
}
