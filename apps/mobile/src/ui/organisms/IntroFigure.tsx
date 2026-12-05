import { View } from 'react-native';

export function IntroFigure({ kind }: { kind: 'spirito' | 'scambi' | 'luoghi' | 'cerchio' }) {
  return (
    <View className="h-[220px] w-[220px] items-center justify-center" accessibilityElementsHidden>
      {kind === 'spirito' ? <Spirito /> : null}
      {kind === 'scambi' ? <Scambi /> : null}
      {kind === 'luoghi' ? <Luoghi /> : null}
      {kind === 'cerchio' ? <Cerchio /> : null}
    </View>
  );
}

function Spirito() {
  return (
    <View className="h-40 w-40 items-center justify-end">
      <View className="h-24 w-24 rounded-full bg-[#7CB342]" />
      <View className="-mt-10 h-20 w-36 rounded-t-full bg-[#2E7D32]" />
    </View>
  );
}

function Scambi() {
  return (
    <View className="flex-row items-end gap-3">
      <View className="h-16 w-16 rounded-full bg-[#7CB342]" />
      <View className="h-24 w-16 rounded-2xl bg-[#2E7D32]" />
      <View className="h-16 w-16 rounded-full bg-[#7CB342]" />
    </View>
  );
}

function Luoghi() {
  return (
    <View className="flex-row flex-wrap justify-center gap-3" style={{ width: 160 }}>
      <View className="h-12 w-12 rounded-full bg-[#7CB342]" />
      <View className="h-12 w-12 rounded-full bg-goldenrod" />
      <View className="h-12 w-12 rounded-full bg-[#2E7D32]" />
      <View className="h-12 w-12 rounded-full bg-[#7CB342]" />
    </View>
  );
}

function Cerchio() {
  return (
    <View className="flex-row items-center">
      <View className="h-20 w-20 rounded-full bg-[#7CB342]" />
      <View className="-ml-6 h-20 w-20 rounded-full bg-[#2E7D32]" />
    </View>
  );
}
