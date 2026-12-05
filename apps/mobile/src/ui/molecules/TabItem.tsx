import { Link, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Glyph } from '@/src/ui/atoms/Glyph';
import type { SectionGlyph } from '@/src/ui/photos';

export function TabItem({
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
        className={`min-h-12 flex-1 items-center justify-center rounded-2xl px-1 py-2 ${
          active ? 'bg-leafWash' : ''
        }`}
      >
        <View className="items-center gap-1">
          <Glyph name={glyph} on={active} />
          <Text
            className={`font-sans text-[11px] leading-4 ${active ? 'font-semibold text-leafInk' : 'text-leafText'}`}
          >
            {label}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}
