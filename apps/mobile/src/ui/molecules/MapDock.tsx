import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { IconGps } from '@/src/ui/atoms/IconGps';
import { IconPercorso } from '@/src/ui/atoms/IconPercorso';
import { IconPosizione } from '@/src/ui/atoms/IconPosizione';
import { IconTogliPosizione } from '@/src/ui/atoms/IconTogliPosizione';
import { forestShadow } from '@/src/ui/photos';

export const mapDockLabels = {
  gps: 'Usa la posizione GPS',
  put: 'Metti la posizione',
  move: 'Sposta la posizione',
  remove: 'Togli la posizione',
  route: 'Calcola percorso',
} as const;

function DockButton({
  label,
  labeled,
  onPress,
  icon,
}: {
  label: string;
  labeled: boolean;
  onPress: () => void;
  icon: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className={`min-h-11 min-w-11 flex-row items-center justify-center rounded-full border border-mist bg-paper ${
        labeled ? 'gap-2 px-3' : ''
      }`}
      style={{ width: labeled ? undefined : 44, height: 44 }}
    >
      {icon}
      {labeled ? <Text className="font-sans text-[13px] font-semibold leading-5 text-leafInk">{label}</Text> : null}
    </Pressable>
  );
}

export function MapDock({
  hasPosition,
  labeled,
  onGps,
  onPut,
  onRemove,
  onRoute,
}: {
  hasPosition: boolean;
  labeled: boolean;
  onGps: () => void;
  onPut: () => void;
  onRemove: () => void;
  onRoute: () => void;
}) {
  const putLabel = hasPosition ? mapDockLabels.move : mapDockLabels.put;
  return (
    <View
      className="gap-2 rounded-2xl border border-mist bg-paper p-2"
      style={{ boxShadow: forestShadow }}
    >
      <DockButton label={mapDockLabels.gps} labeled={labeled} onPress={onGps} icon={<IconGps />} />
      <DockButton label={putLabel} labeled={labeled} onPress={onPut} icon={<IconPosizione />} />
      <DockButton label={mapDockLabels.remove} labeled={labeled} onPress={onRemove} icon={<IconTogliPosizione />} />
      <DockButton label={mapDockLabels.route} labeled={labeled} onPress={onRoute} icon={<IconPercorso />} />
    </View>
  );
}
