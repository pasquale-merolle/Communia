import { useRouter, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Avatar } from '@/src/ui/atoms/Avatar';
import { forestShadow, menuVoice } from '@/src/ui/photos';

export function UserMenuButton({
  name,
  photo,
  unread,
  pathname,
  open,
  onOpenChange,
}: {
  name: string;
  photo?: string;
  unread: number;
  pathname: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const current = menuVoice(pathname);
  const a11y =
    unread > 0
      ? unread === 1
        ? 'Il tuo menu, 1 avviso non letto'
        : `Il tuo menu, ${unread} avvisi non letti`
      : 'Il tuo menu';
  const avvisiMeta = unread === 0 ? undefined : unread === 1 ? '1 non letto' : `${unread} non letti`;

  function go(href: Href) {
    onOpenChange(false);
    router.push(href);
  }

  return (
    <View className="z-20">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={a11y}
        onPress={() => onOpenChange(!open)}
        className="relative"
      >
        <Avatar name={name} photo={photo} size={32} />
        {unread > 0 ? (
          <View className="absolute -right-1 -top-1 min-w-[18px] items-center rounded-full border-2 border-paper bg-goldenrod px-1">
            <Text className="font-sans text-[11px] font-semibold leading-4 text-leafInk">{unread}</Text>
          </View>
        ) : null}
      </Pressable>
      {open ? (
        <View
          className="absolute right-0 top-10 w-[232px] rounded-2xl border border-mist bg-paper py-2"
          style={{ boxShadow: forestShadow }}
        >
          <MenuRow label="Profilo" on={current === 'profilo'} onPress={() => go('/profilo')} />
          <MenuRow
            label="Avvisi"
            meta={avvisiMeta}
            on={current === 'avvisi'}
            onPress={() => go('/avvisi')}
          />
          <MenuRow label="Messaggi" on={current === 'messaggi'} onPress={() => go('/chat')} />
        </View>
      ) : null}
    </View>
  );
}

function MenuRow({
  label,
  meta,
  on,
  onPress,
}: {
  label: string;
  meta?: string;
  on: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      className={`px-4 py-2.5 ${on ? 'bg-leafWash' : ''}`}
    >
      <Text className={`font-sans text-base leading-6 ${on ? 'font-semibold text-leafInk' : 'text-leafText'}`}>
        {label}
      </Text>
      {meta ? <Text className="font-sans text-[13px] leading-5 text-bark">{meta}</Text> : null}
    </Pressable>
  );
}
