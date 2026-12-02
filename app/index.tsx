import { Redirect } from 'expo-router';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { styles } from '@/src/ui/theme';
import { Brand, Button, Page } from '@/src/ui/ui';

export default function Porta() {
  const { ready, me, enterTrial } = useCommunity();
  if (!ready) return <View style={styles.screen} />;
  if (me) return <Redirect href="/bacheca" />;

  return (
    <Page>
      <Brand />
      <Text accessibilityRole="header" style={styles.h1}>
        Questa comunità è su invito
      </Text>
      <Text style={styles.body}>
        Non c’è un’iscrizione aperta. Se abiti da queste parti, chiedi un link a una persona che è già dentro.
      </Text>
      <Text style={styles.body}>
        Il prototipo si può guardare con un profilo di prova, pieno di annunci, scambi e ore già segnati. I vicini veri entrano solo con un invito.
      </Text>
      <Button label="Apri il profilo di prova" onPress={enterTrial} />
    </Page>
  );
}
