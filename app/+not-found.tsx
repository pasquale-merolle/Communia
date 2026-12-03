import { classes } from '@/src/ui/classes';
import { Page, TextLink } from '@/src/ui/ui';
import { Text } from 'react-native';

export default function NotFound() {
  return (
    <Page>
      <Text accessibilityRole="header" className={classes.h1}>
        Questa pagina non c’è
      </Text>
      <Text className={classes.body}>Il collegamento non porta a una schermata di Communia.</Text>
      <TextLink href="/">Torna all’ingresso</TextLink>
    </Page>
  );
}
