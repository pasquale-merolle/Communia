import { Link, Redirect, usePathname, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { Page, Brand } from '@/src/ui/ui';
import { styles } from '@/src/ui/theme';

const links = [
  { href: '/bacheca', label: 'Bacheca' },
  { href: '/mappa', label: 'Mappa' },
  { href: '/chat', label: 'Chat' },
  { href: '/calendario', label: 'Calendario' },
  { href: '/enciclopedia', label: 'Enciclopedia' },
  { href: '/profilo', label: 'Profilo' },
  { href: '/avvisi', label: 'Avvisi' },
];

function active(pathname: string, href: string): boolean {
  if (href === '/bacheca') return pathname === '/bacheca' || pathname.startsWith('/annuncio') || pathname === '/nuovo';
  if (href === '/calendario') return pathname === '/calendario' || pathname === '/evento-nuovo';
  if (href === '/profilo') return pathname === '/profilo' || pathname === '/invita';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Shell({ children }: { children: ReactNode }) {
  const { ready, me, board, remoteNote, mode } = useCommunity();
  const pathname = usePathname();
  if (!ready) return <View style={styles.screen} />;
  if (!me) return <Redirect href="/" />;
  const unread = board.alerts.filter((alert) => alert.userId === me.id && !alert.read).length;
  const banner = remoteNote
    ? remoteNote
    : mode === 'supabase'
      ? `Profilo di ${me.example ? 'prova di ' : ''}${me.name}. I dati sono sul progetto Supabase.`
      : me.example
        ? `Profilo di prova di ${me.name}. I dati di esempio restano su questo dispositivo.`
        : `Profilo di ${me.name}. I dati restano su questo dispositivo.`;

  return (
    <Page>
      <Brand />
      <View style={styles.nav}>
        {links.map((link) => {
          const on = active(pathname, link.href);
          const label = link.href === '/avvisi' && unread > 0 ? `Avvisi (${unread})` : link.label;
          return (
            <Link
              key={link.href}
              href={link.href as Href}
              accessibilityState={{ selected: on }}
              style={[styles.navLink, on ? styles.navLinkOn : null]}
            >
              {label}
            </Link>
          );
        })}
      </View>
      <View style={styles.banner}>
        <Text style={styles.bannerText}>{banner}</Text>
      </View>
      {children}
    </Page>
  );
}
