import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { Body, TextLink } from '@/src/ui/atoms';
import { AppTemplate } from '@/src/ui/templates';

export default function ScambioConclusoScreen() {
  const { board } = useCommunity();
  return (
    <AppTemplate>
      <View>
        <Text className="font-sans text-5xl leading-tight text-leafInk">{board.exchanges.length}</Text>
        <Body>
          Questo è il numero degli scambi conclusi nella comunità. Il messaggio che vi siete scritti non è entrato nel
          conto: è entrato questo gesto.
        </Body>
        <TextLink href="/bacheca">Torna alla bacheca</TextLink>
        <TextLink href="/profilo">Guarda reputazione e ore</TextLink>
      </View>
    </AppTemplate>
  );
}
