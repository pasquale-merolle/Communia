import { Text, View } from 'react-native';

import { forestShadow } from '@/src/ui/photos';

export function MapRouteBanner({
  title,
  meta,
  tone = 'default',
}: {
  title: string;
  meta: string;
  tone?: 'default' | 'error';
}) {
  return (
    <View
      className={`rounded-2xl border px-3 py-2 ${tone === 'error' ? 'border-mist bg-note' : 'border-mist bg-paper'}`}
      style={{ boxShadow: forestShadow }}
    >
      <Text className="font-sans text-base font-semibold leading-6 text-leafInk">{title}</Text>
      <Text className="font-sans text-[13px] leading-5 text-bark">{meta}</Text>
    </View>
  );
}
