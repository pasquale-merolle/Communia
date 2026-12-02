import { styles } from '@/src/ui/theme';
import { Page, TextLink } from '@/src/ui/ui';
import { Text } from 'react-native';

export default function NotFound() {
  return (
    <Page>
      <Text accessibilityRole="header" style={styles.h1}>
        Questa pagina non c’è
      </Text>
      <Text style={styles.body}>Il collegamento non porta a una schermata di Communia.</Text>
      <TextLink href="/">Torna all’ingresso</TextLink>
    </Page>
  );
}
