import { Pressable, Text, View } from 'react-native';

export function DataBanner({
  mode,
  remoteNote,
  onRetry,
}: {
  mode: 'locale' | 'api';
  remoteNote: string | null;
  onRetry?: () => void;
}) {
  if (remoteNote) {
    return (
      <View className="flex-row flex-wrap items-center gap-2 bg-paper px-5 py-2">
        <Text className="flex-1 font-sans text-[13px] leading-5 text-bark">
          Non riesco a raggiungere la comunità. Restano i dati su questo dispositivo.
        </Text>
        {onRetry ? (
          <Pressable accessibilityRole="button" onPress={onRetry}>
            <Text className="font-sans text-[13px] font-semibold text-leafInk underline">Riprova</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }
  const community = mode === 'api';
  return (
    <View className="flex-row flex-wrap items-center gap-2 bg-paper px-5 py-2">
      <Text className="font-sans text-[13px] leading-5 text-bark">
        {community ? 'I dati sono nella comunità.' : 'I dati restano su questo dispositivo.'}
      </Text>
      <View className="rounded-full bg-leafWash px-2.5 py-0.5">
        <Text className="font-sans text-[12px] leading-4 text-leafInk">
          {community ? 'In comunità' : 'Su questo dispositivo'}
        </Text>
      </View>
    </View>
  );
}

export function dataLine(mode: 'locale' | 'api', remoteNote: string | null): string {
  if (remoteNote) return 'Non riesco a raggiungere la comunità. Restano i dati su questo dispositivo.';
  return mode === 'api' ? 'I dati sono nella comunità.' : 'I dati restano su questo dispositivo.';
}
