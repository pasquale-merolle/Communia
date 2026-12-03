import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { classes } from '@/src/ui/classes';
import { Shell } from '@/src/ui/Shell';
import { TextLink } from '@/src/ui/ui';

export default function ScambioConclusoScreen() {
  const { board } = useCommunity();
  return (
    <Shell>
      <View>
        <Text accessibilityRole="header" className={classes.h1}>
          Scambio concluso
        </Text>
        <Text className={classes.metric}>{board.exchanges.length}</Text>
        <Text className={classes.body}>
          Questo è il numero degli scambi conclusi nella comunità. Il messaggio che vi siete scritti non è entrato nel conto: è entrato questo gesto.
        </Text>
        <TextLink href="/bacheca">Torna alla bacheca</TextLink>
        <TextLink href="/profilo">Guarda reputazione e ore</TextLink>
      </View>
    </Shell>
  );
}
