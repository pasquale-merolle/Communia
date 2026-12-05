import { Link, type Href } from 'expo-router';
import { Text } from 'react-native';

export function TextLink({
  href,
  onPress,
  children,
}: {
  href?: string;
  onPress?: () => void;
  children: string;
}) {
  const className = 'mb-3 font-sans text-base leading-6 text-leafInk underline';
  if (href) {
    return (
      <Link href={href as Href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <Text accessibilityRole="link" onPress={onPress} className={className}>
      {children}
    </Text>
  );
}
