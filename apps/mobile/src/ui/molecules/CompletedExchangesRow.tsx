import { Link } from 'expo-router';
import { Text, View } from 'react-native';

export function CompletedExchangesRow({ count }: { count: number }) {
  const meta = count > 0 ? `${count} nella comunità` : 'Nessuno, per ora';
  const a11y = count > 0 ? `Scambi conclusi, ${count} nella comunità` : 'Scambi conclusi, nessuno per ora';
  return (
    <Link href="/scambio-concluso" accessibilityLabel={a11y} className="mb-4">
      <View className="rounded-[14px] bg-leafWash px-4 py-3">
        <Text className="font-sans text-base font-semibold leading-6 text-leafInk">Scambi conclusi</Text>
        <Text className="font-sans text-[13px] leading-5 text-bark">{meta}</Text>
      </View>
    </Link>
  );
}
