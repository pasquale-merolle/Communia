import { View } from 'react-native';

import type { SectionGlyph } from '@/src/ui/photos';

export function Glyph({ name, on = false, size = 16 }: { name: SectionGlyph; on?: boolean; size?: number }) {
  const color = on ? '#12351F' : '#2A4A32';
  const stroke = Math.max(1.5, size * 0.12);
  if (name === 'bacheca') {
    return (
      <View
        style={{
          width: size,
          height: size * 0.78,
          borderWidth: stroke,
          borderColor: color,
          borderRadius: 3,
        }}
      >
        <View style={{ marginTop: size * 0.18, height: stroke, backgroundColor: color, marginHorizontal: 3 }} />
        <View style={{ marginTop: 3, height: stroke, backgroundColor: color, marginHorizontal: 3 }} />
      </View>
    );
  }
  if (name === 'mappa') {
    return (
      <View style={{ width: size, height: size, alignItems: 'center' }}>
        <View
          style={{
            width: size * 0.55,
            height: size * 0.55,
            borderRadius: size,
            backgroundColor: color,
          }}
        />
        <View
          style={{
            width: 0,
            height: 0,
            marginTop: -2,
            borderLeftWidth: size * 0.22,
            borderRightWidth: size * 0.22,
            borderTopWidth: size * 0.32,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            borderTopColor: color,
          }}
        />
      </View>
    );
  }
  if (name === 'calendario') {
    return (
      <View
        style={{
          width: size,
          height: size * 0.9,
          borderWidth: stroke,
          borderColor: color,
          borderRadius: 3,
          paddingTop: 4,
        }}
      >
        <View style={{ height: stroke, backgroundColor: color }} />
      </View>
    );
  }
  return (
    <View style={{ width: size * 0.85, height: size, justifyContent: 'center', gap: 3 }}>
      <View style={{ height: stroke, backgroundColor: color, width: '100%' }} />
      <View style={{ height: stroke, backgroundColor: color, width: '80%' }} />
      <View style={{ height: stroke, backgroundColor: color, width: '90%' }} />
    </View>
  );
}
