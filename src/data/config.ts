/**
 * Interruttore dei dati.
 * Con entrambe le variabili l'app usa Supabase (tabelle in supabase/schema.sql).
 * Senza, usa i dati di esempio e li tiene su questo dispositivo.
 */
export const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '';
export const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';

export const dataMode = supabaseUrl && supabaseAnonKey ? 'supabase' : 'locale';

export const center = { lat: 44.34275, lng: 11.07727, name: 'Ca Bortolani' };
