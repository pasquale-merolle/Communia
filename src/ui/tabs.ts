export const tabs = [
  { href: '/bacheca', label: 'Bacheca' },
  { href: '/mappa', label: 'Mappa' },
  { href: '/chat', label: 'Chat' },
  { href: '/calendario', label: 'Calendario' },
  { href: '/profilo', label: 'Profilo' },
] as const;

export type TabHref = (typeof tabs)[number]['href'];

export function tabActive(pathname: string, href: TabHref): boolean {
  if (href === '/bacheca') {
    return (
      pathname === '/bacheca' ||
      pathname.startsWith('/annuncio') ||
      pathname === '/nuovo' ||
      pathname === '/scambio-concluso' ||
      pathname === '/concludi'
    );
  }
  if (href === '/mappa') return pathname === '/mappa';
  if (href === '/chat') return pathname === '/chat' || pathname.startsWith('/chat/');
  if (href === '/calendario') return pathname === '/calendario' || pathname === '/evento-nuovo';
  if (href === '/profilo') return pathname === '/profilo' || pathname === '/invita';
  return false;
}
