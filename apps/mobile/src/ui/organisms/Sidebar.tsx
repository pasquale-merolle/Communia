import { Text, View } from 'react-native';

import { TextLink } from '@/src/ui/atoms/TextLink';
import { Brand } from '@/src/ui/molecules/Brand';
import { SidebarItem } from '@/src/ui/molecules/SidebarItem';
import { activeSection, sections } from '@/src/ui/photos';

export function Sidebar({
  pathname,
  dataLine,
}: {
  pathname: string;
  dataLine: string;
}) {
  const current = activeSection(pathname);
  return (
    <View className="w-[248px] justify-between bg-sidebar px-4 py-6">
      <View>
        <Brand showPlace={false} />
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
