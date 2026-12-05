import { Link, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Glyph } from '@/src/ui/atoms/Glyph';
import type { SectionGlyph } from '@/src/ui/photos';

export function SidebarItem({
  href,
  label,
  glyph,
  active,
}: {
  href: string;
  label: string;
  glyph: SectionGlyph;
  active: boolean;
}) {
  return (
    <Link href={href as Href} asChild>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected: active }}
        className={`mb-1 rounded-2xl px-3 py-2.5 ${active ? 'bg-leafWash' : ''}`}
      >
        <View className="flex-row items-center gap-3">
          <Glyph name={glyph} on={active} />
          <Text className={`font-sans text-base leading-6 ${active ? 'font-semibold text-leafInk' : 'text-leafText'}`}>
            {label}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}
