import { Text, View } from 'react-native';

import { Meta } from '@/src/ui/atoms/Meta';
import { Pin } from '@/src/ui/atoms/Pin';
import { TextLink } from '@/src/ui/atoms/TextLink';
import { Brand } from '@/src/ui/molecules/Brand';
import { SidebarItem } from '@/src/ui/molecules/SidebarItem';
import { activeSection, sections } from '@/src/ui/photos';

export function Sidebar({
  pathname,
  dataLine,
  communityName,
}: {
  pathname: string;
  dataLine: string;
  communityName: string;
}) {
  const current = activeSection(pathname);
  return (
    <View className="w-[248px] justify-between bg-sidebar px-4 py-6">
      <View>
        <View accessibilityLabel={communityName ? `Comunità attiva: ${communityName}` : undefined}>
          <Brand showPlace={false} />
          {communityName ? (
            <View className="mt-2 flex-row items-center gap-1.5 px-1">
              <Pin size={14} />
              <Meta>{communityName}</Meta>
            </View>
          ) : null}
        </View>
        {sections.map((section) => (
          <SidebarItem
            key={section.href}
            href={section.href}
            label={section.label}
            glyph={section.glyph}
            active={current === section.href}
          />
        ))}
      </View>
      <View>
        <TextLink href="/invita">Invita un vicino</TextLink>
        <Text className="font-sans text-[13px] leading-5 text-bark">{dataLine}</Text>
      </View>
    </View>
  );
}
