import { Redirect } from 'expo-router';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { classes } from '@/src/ui/classes';
import { Brand, Button, Page } from '@/src/ui/ui';

export default function Porta() {
  const { ready, me, enterTrial } = useCommunity();
  if (!ready) return <View className="flex-1 bg-linen" />;
  if (me) return <Redirect href="/bacheca" />;

  return (
    <Page>
      <Brand />
      <Text accessibilityRole="header" className={classes.h1}>
        Questa comunità è su invito
      </Text>
      <Text className={classes.body}>
        Non c’è un’iscrizione aperta. Se abiti da queste parti, chiedi un link a una persona che è già dentro.
      </Text>
      <Text className={classes.body}>
        Il prototipo si può guardare con un profilo di prova, pieno di annunci, scambi e ore già segnati. I vicini veri entrano solo con un invito.
      </Text>
      <Button label="Apri il profilo di prova" onPress={enterTrial} />
    </Page>
  );
}
