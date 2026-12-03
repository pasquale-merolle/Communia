import { Link } from 'expo-router';
import { Text, View } from 'react-native';

import { Brand } from '@/src/ui/ui';

export function AppHeader({ unread }: { unread: number }) {
  const label = unread > 0 ? `Avvisi (${unread})` : 'Avvisi';
  return (
    <View className="flex-row items-start justify-between gap-3 px-5 pt-7">
      <Brand />
      <Link
        href="/avvisi"
        accessibilityLabel={label}
        className="rounded-full bg-leafWash px-3 py-2 font-sans text-base font-bold text-leafInk hover:bg-forest hover:text-white"
      >
        {label}
      </Link>
    </View>
  );
}
