import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';

import { useCommunity } from '@/src/data/store';
import { Body, Button, Title } from '@/src/ui/atoms';
import { photos } from '@/src/ui/photos';
import { GuestTemplate } from '@/src/ui/templates';

export default function InvitoRegistratoScreen() {
  const params = useLocalSearchParams<{ comunita?: string | string[] }>();
  const nome = Array.isArray(params.comunita) ? params.comunita[0] : params.comunita ?? 'un’altra comunità';
  const { ready, me } = useCommunity();
  const router = useRouter();

  if (!ready) return <GuestTemplate photo={photos.sav07}>{null}</GuestTemplate>;
  if (!me) return <Redirect href="/" />;

  return (
    <GuestTemplate photo={photos.sav07}>
      <Title>Invito registrato</Title>
      <Body>{`L’invito per ${nome} è negli avvisi. Accettalo quando vuoi entrare lì.`}</Body>
      <Button label="Vai agli avvisi" onPress={() => router.replace('/avvisi')} />
    </GuestTemplate>
  );
}