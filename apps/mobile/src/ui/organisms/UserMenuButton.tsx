import { useRouter, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { Avatar } from '@/src/ui/atoms/Avatar';
import { Meta } from '@/src/ui/atoms/Meta';
import { forestShadow, menuVoice } from '@/src/ui/photos';

export function UserMenuButton({
  name,
  photo,
  unread,
  pathname,
  open,
  onOpenChange,
  activeCommunityId,
  activeCommunityName,
}: {
  name: string;
  photo?: string;
  unread: number;
  pathname: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeCommunityId: string;
  activeCommunityName: string;
}) {
  const router = useRouter();
  const { memberships, switchCommunity } = useCommunity();
  const current = menuVoice(pathname);
  const a11y =
    unread > 0
      ? unread === 1
        ? 'Il tuo menu, 1 avviso non letto'
        : `Il tuo menu, ${unread} avvisi non letti`
      : 'Il tuo menu';
  const avvisiMeta = unread === 0 ? undefined : unread === 1 ? '1 non letto' : `${unread} non letti`;
  const activeMembership = memberships.find((item) => item.communityId === activeCommunityId);
  const showNewCommunity = activeMembership?.role === 'referente';

  function go(href: Href) {
    onOpenChange(false);
    router.push(href);
  }

  async function chooseCommunity(communityId: string) {
    if (communityId === activeCommunityId) {
      onOpenChange(false);
      return;
    }
    await switchCommunity(communityId);
    onOpenChange(false);
    router.replace('/bacheca');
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
          <View className="my-2 border-t border-mist" />
          <View className="px-4 pb-1">
            <Meta>Le tue comunità</Meta>
          </View>
          {memberships
            .filter((item) => item.role != null)
            .map((item) => {
              const active = item.communityId === activeCommunityId;
              return (
                <MenuRow
                  key={item.communityId}
                  label={item.communityName}
                  meta={active ? 'Attiva' : undefined}
                  on={active}
                  a11y={`${item.communityName}${active ? ', attiva' : ''}`}
                  onPress={() => void chooseCommunity(item.communityId)}
                />
              );
            })}
          {showNewCommunity ? (
            <MenuRow label="Nuova comunità" on={false} onPress={() => go('/comunita-nuova')} />
          ) : null}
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
  a11y,
}: {
  label: string;
  meta?: string;
  on: boolean;
  onPress: () => void;
  a11y?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      accessibilityState={{ selected: on }}
      onPress={onPress}
      className={`px-4 py-2.5 ${on ? 'bg-leafWash' : ''}`}
    >
      <Text
        numberOfLines={1}
        className={`font-sans text-base leading-6 ${on ? 'font-semibold text-leafInk' : 'text-leafText'}`}
      >
        {label}
      </Text>
      {meta ? <Text className="font-sans text-[13px] leading-5 text-bark">{meta}</Text> : null}
    </Pressable>
  );
}