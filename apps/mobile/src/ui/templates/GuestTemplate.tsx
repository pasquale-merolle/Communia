import type { ReactNode } from 'react';
import { ScrollView, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { GuestPanel } from '@/src/ui/organisms/GuestPanel';
import { HeroFullBleed } from '@/src/ui/organisms/Hero';

export function GuestTemplate({
  children,
  photo,
}: {
  children: ReactNode;
  photo: ImageSourcePropType;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-linen">
      <StatusBar style="light" />
      <HeroFullBleed photo={photo} />
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="min-h-full justify-end lg:items-center lg:justify-center"
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16), paddingTop: insets.top }}
      >
        <GuestPanel>{children}</GuestPanel>
      </ScrollView>
    </View>
  );
}
