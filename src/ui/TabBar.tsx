import { Link, type Href } from 'expo-router';
import { View } from 'react-native';

import { tabActive, tabs } from '@/src/ui/tabs';

export function TabBar({ pathname }: { pathname: string }) {
  return (
    <View className="flex-row flex-wrap justify-between gap-1 border-t border-forest/20 bg-linen px-2 py-2">
      {tabs.map((tab) => {
        const on = tabActive(pathname, tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href as Href}
            accessibilityState={{ selected: on }}
            className={`flex-1 rounded-full px-1 py-2 text-center font-sans text-sm leading-5 ${
              on
                ? 'bg-leafWash font-bold text-leafInk'
                : 'text-leafText hover:bg-leafWash/70 active:bg-leafWash'
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </View>
  );
}
