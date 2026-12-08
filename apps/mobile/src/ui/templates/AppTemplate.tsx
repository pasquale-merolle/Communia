import { Redirect, usePathname } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { useCommunity } from '@/src/data/store';
import { DataBanner, dataLine } from '@/src/ui/organisms/DataBanner';
import { HeroDesktop, HeroMobile } from '@/src/ui/organisms/Hero';
import { Sidebar } from '@/src/ui/organisms/Sidebar';
import { TabBar } from '@/src/ui/organisms/TabBar';
import { UserMenuButton } from '@/src/ui/organisms/UserMenuButton';
import { DESKTOP, photoFor, titleFor } from '@/src/ui/photos';

export function AppTemplate({
  children,
  title,
  content = 'column',
}: {
  children: ReactNode;
  title?: string;
  content?: 'feed' | 'column' | 'wide';
}) {
  const { ready, me, board, remoteNote, mode, refresh, roleRequired, activeCommunityName } = useCommunity();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const desktop = width >= DESKTOP;
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  if (!ready) return <View className="flex-1 bg-linen" />;
  if (!me) return <Redirect href="/" />;
  if (roleRequired) return <Redirect href="/scelta-ruolo" />;
  if (!me.introSeen && pathname !== '/introduzione') return <Redirect href="/introduzione" />;

  const unread = board.alerts.filter((alert) => !alert.read).length;
  const heading = title ?? titleFor(pathname);
  const photo = photoFor(pathname);
  const line = dataLine(mode, remoteNote);
  const menu = (
    <UserMenuButton
      name={me.name}
      photo={me.photo}
      unread={unread}
      pathname={pathname}
      open={menuOpen}
      onOpenChange={setMenuOpen}
      activeCommunityId={board.activeCommunityId}
      activeCommunityName={activeCommunityName}
    />
  );

  function retry() {
    void refresh();
  }

  const body = (
    <ScrollView
      className="flex-1 bg-paper"
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
      scrollEventThrottle={16}
      onScroll={(event) => {
        if (desktop) return;
        setCollapsed(event.nativeEvent.contentOffset.y > 24);
      }}
      contentContainerClassName={`${
        content === 'wide' ? (desktop ? 'px-10' : 'px-4') : desktop ? 'px-8' : 'px-5'
      } pb-10 pt-4 ${desktop && content === 'column' ? 'max-w-[720px]' : ''}`}
    >
      {children}
    </ScrollView>
  );

  return (
    <View className="flex-1 bg-paper">
      <StatusBar style="light" />
      {menuOpen ? (
        <Pressable
          accessibilityLabel="Chiudi il menu"
          onPress={() => setMenuOpen(false)}
          className="absolute inset-0 z-10"
        />
      ) : null}
      {desktop ? (
        <View className="flex-1 flex-row">
          <Sidebar pathname={pathname} dataLine={line} communityName={activeCommunityName} />
          <View className="flex-1">
            <HeroDesktop title={heading} subtitle={activeCommunityName} photo={photo} menu={menu} />
            {body}
          </View>
        </View>
      ) : (
        <View className="flex-1">
          <HeroMobile
            title={heading}
            subtitle={activeCommunityName}
            photo={photo}
            collapsed={collapsed}
            paddingTop={Math.max(insets.top, 12)}
            menu={menu}
          />
          <DataBanner mode={mode} remoteNote={remoteNote} onRetry={retry} />
          {body}
          <TabBar pathname={pathname} />
        </View>
      )}
    </View>
  );
}
