import { View } from 'react-native';

export function PlaceDisc() {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="h-2.5 w-2.5 rounded-full bg-goldenrod"
    />
  );
}
