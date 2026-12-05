import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabItem } from '@/src/ui/molecules/TabItem';
import { activeSection, sections } from '@/src/ui/photos';

export function TabBar({ pathname }: { pathname: string }) {
  const insets = useSafeAreaInsets();
  const current = activeSection(pathname);
  return (
    <View className="flex-row border-t border-mist bg-paper px-2 pt-1" style={{ paddingBottom: Math.max(insets.bottom, 8) }}>
      {sections.map((section) => (
        <TabItem
          key={section.href}
          href={section.href}
          label={section.label}
          glyph={section.glyph}
          active={current === section.href}
        />
      ))}
    </View>
  );
}
