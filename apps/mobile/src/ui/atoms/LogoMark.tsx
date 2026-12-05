import { View } from 'react-native';

const LIGHT = '#7CB342';
const DARK = '#2E7D32';

export function LogoMark({ size = 28, inverted = false }: { size?: number; inverted?: boolean }) {
  const fill = inverted ? '#FFFFFF' : DARK;
  const shine = inverted ? 'rgba(255,255,255,0.85)' : LIGHT;
  const lobe = size * 0.42;
  const stroke = Math.max(2, size * 0.09);
  const arm = size * 0.46;

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size }}
    >
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: size * 0.22,
          width: arm,
          height: arm,
          borderRadius: arm,
          borderWidth: stroke,
          borderColor: shine,
          borderRightColor: 'transparent',
          borderBottomColor: 'transparent',
          transform: [{ rotate: '-28deg' }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          right: 0,
          top: size * 0.22,
          width: arm,
          height: arm,
          borderRadius: arm,
          borderWidth: stroke,
          borderColor: shine,
          borderLeftColor: 'transparent',
          borderBottomColor: 'transparent',
          transform: [{ rotate: '28deg' }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: size * 0.18,
          top: size * 0.3,
          width: lobe,
          height: lobe,
          borderRadius: lobe,
          backgroundColor: fill,
        }}
      />
      <View
        style={{
          position: 'absolute',
          right: size * 0.18,
          top: size * 0.3,
          width: lobe,
          height: lobe,
          borderRadius: lobe,
          backgroundColor: fill,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: size * 0.28,
          top: size * 0.46,
          width: size * 0.44,
          height: size * 0.44,
          backgroundColor: fill,
          transform: [{ rotate: '45deg' }],
          borderBottomRightRadius: 4,
        }}
      />
    </View>
  );
}
