import { View } from 'react-native';

export function Pin({ size = 14 }: { size?: number }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="rounded-full bg-goldenrod"
      style={{ width: size, height: size }}
    />
  );
}
