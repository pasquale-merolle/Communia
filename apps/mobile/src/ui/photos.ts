import type { ImageSourcePropType } from 'react-native';

export const photos = {
  savigno: require('../../assets/images/valsamoggia_Savigno-1280x900.jpg') as ImageSourcePropType,
  savigno2: require('../../assets/images/valsamoggia_savigno2-1280x900.jpg') as ImageSourcePropType,
  savigno3: require('../../assets/images/valsamoggia_savigno3-1280x900.jpg') as ImageSourcePropType,
  savigno4: require('../../assets/images/valsamoggia_savigno4-1280x900.jpg') as ImageSourcePropType,
  sav07: require('../../assets/images/SAV_07-1280x900.jpg') as ImageSourcePropType,
};

export const forestShadow = '0 4px 16px rgba(31, 107, 50, 0.14)';

export const DESKTOP = 1024;

export function photoFor(pathname: string): ImageSourcePropType {
  if (pathname === '/onboarding') return photos.sav07;
  if (pathname === '/bacheca') return photos.savigno;
  if (pathname.startsWith('/annuncio')) return photos.savigno2;
  if (pathname === '/nuovo') return photos.savigno3;
  if (pathname === '/mappa') return photos.savigno4;
  if (pathname === '/chat') return photos.sav07;
  if (pathname.startsWith('/chat/')) return photos.savigno;
  if (pathname === '/calendario') return photos.savigno2;
  if (pathname === '/evento-nuovo') return photos.savigno3;
  if (pathname === '/profilo') return photos.savigno4;
  if (pathname === '/invita') return photos.sav07;
  if (pathname === '/avvisi') return photos.savigno;
  if (pathname === '/scambio-concluso') return photos.savigno2;
  if (pathname === '/enciclopedia') return photos.savigno3;
  if (pathname.startsWith('/enciclopedia/')) return photos.savigno4;
  if (pathname === '/concludi') return photos.sav07;
  return photos.savigno;
}

export function titleFor(pathname: string): string {
  if (pathname === '/bacheca') return 'Bacheca';
  if (pathname.startsWith('/annuncio')) return 'Annuncio';
  if (pathname === '/nuovo') return 'Inserisci un annuncio';
  if (pathname === '/mappa') return 'Mappa';
  if (pathname === '/calendario') return 'Calendario';
  if (pathname === '/evento-nuovo') return 'Nuovo evento';
  if (pathname === '/chat' || pathname.startsWith('/chat/')) return 'Messaggi';
  if (pathname === '/profilo') return 'Profilo';
  if (pathname === '/invita') return 'Invita';
  if (pathname === '/avvisi') return 'Avvisi';
  if (pathname === '/scambio-concluso') return 'Scambi conclusi';
  if (pathname === '/enciclopedia' || pathname.startsWith('/enciclopedia/')) return 'Enciclopedia';
  if (pathname === '/concludi') return 'Segna lo scambio concluso';
  return 'Communia';
}

export const sections = [
  { href: '/bacheca', label: 'Bacheca', glyph: 'bacheca' },
  { href: '/mappa', label: 'Mappa', glyph: 'mappa' },
  { href: '/calendario', label: 'Calendario', glyph: 'calendario' },
  { href: '/enciclopedia', label: 'Enciclopedia', glyph: 'enciclopedia' },
] as const;

export type SectionHref = (typeof sections)[number]['href'];
export type SectionGlyph = (typeof sections)[number]['glyph'];

export function activeSection(pathname: string): SectionHref | null {
  if (
    pathname === '/' ||
    pathname === '/onboarding' ||
    pathname === '/profilo' ||
    pathname === '/invita' ||
    pathname === '/avvisi' ||
    pathname === '/chat' ||
    pathname.startsWith('/chat/')
  ) {
    return null;
  }
  if (
    pathname === '/bacheca' ||
    pathname.startsWith('/annuncio') ||
    pathname === '/nuovo' ||
    pathname === '/scambio-concluso' ||
    pathname === '/concludi'
  ) {
    return '/bacheca';
  }
  if (pathname === '/mappa') return '/mappa';
  if (pathname === '/calendario' || pathname === '/evento-nuovo') return '/calendario';
  if (pathname.startsWith('/enciclopedia')) return '/enciclopedia';
  return null;
}

export function menuVoice(pathname: string): 'profilo' | 'avvisi' | 'messaggi' | null {
  if (pathname === '/profilo') return 'profilo';
  if (pathname === '/avvisi') return 'avvisi';
  if (pathname === '/chat' || pathname.startsWith('/chat/')) return 'messaggi';
  return null;
}
