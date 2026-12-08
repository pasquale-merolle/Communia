import type { ReactNode } from 'react';
import { Image, Text, View, type ImageSourcePropType } from 'react-native';

import { LogoWhite } from '@/src/ui/atoms/LogoWhite';

function Photo({ source }: { source: ImageSourcePropType }) {
  return (
    <View className="absolute inset-0 overflow-hidden">
      <Image
        source={source}
        resizeMode="cover"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ width: '100%', height: '100%' }}
      />
      <View className="absolute inset-0 bg-black/45" />
    </View>
  );
}

export function HeroMobile({
  title,
  subtitle,
  photo,
  collapsed,
  paddingTop,
  menu,
}: {
  title: string;
  subtitle?: string;
  photo: ImageSourcePropType;
  collapsed: boolean;
  paddingTop: number;
  menu: ReactNode;
}) {
  return (
    <View className="z-20" style={{ height: collapsed ? Math.max(64, paddingTop + 44) : 196 }}>
      <Photo source={photo} />
      <View className="flex-1 flex-row items-end justify-between gap-3 px-4 pb-3" style={{ paddingTop }}>
        <View
          className="min-w-0 flex-1"
          accessibilityLabel={subtitle ? `Comunità attiva: ${subtitle}` : undefined}
        >
          <View className="flex-row items-center gap-3">
            <LogoWhite size={collapsed ? 20 : 24} />
            <Text numberOfLines={1} className="flex-1 font-sans text-lg font-semibold text-white">
              {title}
            </Text>
          </View>
          {subtitle && !collapsed ? (
            <Text numberOfLines={1} className="mt-1 pl-9 font-sans text-[13px] leading-5 text-paper/85">
              {subtitle}
            </Text>
          ) : null}
        </View>
        {menu}
      </View>
    </View>
  );
}

export function HeroDesktop({
  title,
  subtitle,
  photo,
  menu,
}: {
  title: string;
  subtitle?: string;
  photo: ImageSourcePropType;
  menu: ReactNode;
}) {
  return (
    <View className="z-20 h-[200px]">
      <Photo source={photo} />
      <View className="flex-1 flex-row items-end justify-between gap-3 px-8 pb-5">
        <View className="flex-1" accessibilityLabel={subtitle ? `Comunità attiva: ${subtitle}` : undefined}>
          <Text numberOfLines={1} className="font-sans text-2xl font-semibold text-white">
            {title}
          </Text>
          {subtitle ? (
            <Text numberOfLines={1} className="mt-1 font-sans text-[13px] leading-5 text-paper/85">
              {subtitle}
            </Text>
          ) : null}
        </View>
        {menu}
      </View>
    </View>
  );
}

export function HeroFullBleed({ photo }: { photo: ImageSourcePropType }) {
  return (
    <View className="absolute inset-0">
      <Photo source={photo} />
    </View>
  );
}
