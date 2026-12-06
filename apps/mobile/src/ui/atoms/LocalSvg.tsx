import { SvgXml } from 'react-native-svg';

export function LocalSvg({
  xml,
  width,
  height,
}: {
  xml: string;
  width: number;
  height: number;
}) {
  return <SvgXml xml={xml} width={width} height={height} />;
}
