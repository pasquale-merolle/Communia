import { Redirect, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { AppHeader } from '@/src/ui/AppHeader';
import { TabBar } from '@/src/ui/TabBar';
import { PhoneFrame } from '@/src/ui/ui';

export function Shell({ children }: { children: ReactNode }) {
  const { ready, me, board, remoteNote, mode } = useCommunity();
  const pathname = usePathname();
  if (!ready) return <View className="flex-1 bg-linen" />;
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
    <PhoneFrame footer={<TabBar pathname={pathname} />}>
      <AppHeader unread={unread} />
      <Text className="px-5 pb-2 font-sans text-base leading-6 text-bark">{banner}</Text>
      <ScrollView className="flex-1" contentContainerClassName="px-5 pb-8" keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </PhoneFrame>
  );
}
