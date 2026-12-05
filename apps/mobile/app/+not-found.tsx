import { View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { Body, TextLink, Title } from '@/src/ui/atoms';
import { photos } from '@/src/ui/photos';
import { AppTemplate, GuestTemplate } from '@/src/ui/templates';

export default function NotFound() {
  const { ready, me } = useCommunity();
  if (!ready) return <View className="flex-1 bg-linen" />;

  if (me) {
    return (
      <AppTemplate title="Questa pagina non c’è.">
        <Body>Il collegamento non porta a una schermata di Communia.</Body>
        <TextLink href="/bacheca">Bacheca</TextLink>
      </AppTemplate>
    );
  }

  return (
    <GuestTemplate photo={photos.savigno}>
      <Title>Questa pagina non c’è.</Title>
      <Body>Il collegamento non porta a una schermata di Communia.</Body>
      <TextLink href="/">Ingresso</TextLink>
    </GuestTemplate>
  );
}
