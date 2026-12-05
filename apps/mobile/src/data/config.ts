/**
 * Con EXPO_PUBLIC_API_URL il client parla solo con l'API.
 * Senza, resta il seme su questo dispositivo.
 */
export const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/$/, '') ?? '';

export const dataMode = apiUrl ? 'api' : 'locale';

export const center = { lat: 44.34275, lng: 11.07727, name: 'Ca Bortolani' };
