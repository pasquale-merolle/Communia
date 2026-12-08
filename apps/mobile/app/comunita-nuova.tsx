import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { Body, Button, Title } from '@/src/ui/atoms';
import { Field } from '@/src/ui/molecules';
import { AppTemplate } from '@/src/ui/templates';

export default function ComunitaNuovaScreen() {
  const { ready, me, board, memberships, createCommunity, roleRequired } = useCommunity();
  const router = useRouter();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const active = memberships.find((item) => item.communityId === board.activeCommunityId);
  const canCreate = active?.role === 'referente';

  if (!ready) return null;
  if (!me || roleRequired) return <Redirect href="/scelta-ruolo" />;
  if (!canCreate) return <Redirect href="/bacheca" />;

  return (
    <AppTemplate>
      <View>
        <Title>Nuova comunità</Title>
        <Body>
          La comunità nasce vuota: bacheca, calendario, enciclopedia e messaggi aspettano i primi passi. Sei
          referente, senza invitare te stesso.
        </Body>
        <Field
          label="Nome della comunità"
          placeholder="Es. Ca Bortolani · Valsamoggia"
          value={name}
          onChangeText={(value) => {
            setName(value);
            setError('');
          }}
          error={error}
        />
        <Button
          label={saving ? 'Creo la comunità…' : 'Crea la comunità'}
          onPress={() => {
            if (saving) return;
            if (name.trim().length === 0) {
              setError('Scrivi un nome per la comunità.');
              return;
            }
            setSaving(true);
            void createCommunity(name).then((result) => {
              setSaving(false);
              if (!result.ok) {
                setError(result.reason);
                return;
              }
              router.replace('/bacheca');
            });
          }}
        />
        <Button label="Annulla" kind="ghost" onPress={() => router.back()} />
      </View>
    </AppTemplate>
  );
}