import { Image, Text, View } from 'react-native';

export function Avatar({
  name,
  size = 40,
  photo,
  dimmed = false,
}: {
  name: string;
  size?: number;
  photo?: string;
  dimmed?: boolean;
}) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  const portrait = photo?.trim() ?? '';
  return (
    <View
      className={`items-center justify-center overflow-hidden rounded-full bg-cardEarth ${dimmed ? 'opacity-40' : ''}`}
      style={{ width: size, height: size }}
    >
      {portrait ? (
        <Image
          accessible={false}
          source={{ uri: portrait }}
          resizeMode="cover"
          style={{ width: size, height: size }}
        />
      ) : (
        <Text
          className="font-sans font-semibold text-leafInk"
          style={{ fontSize: Math.round(size * 0.4), lineHeight: Math.round(size * 0.48) }}
        >
          {initial}
        </Text>
      )}
    </View>
  );
}
