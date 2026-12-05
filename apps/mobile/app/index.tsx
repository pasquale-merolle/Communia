import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';

import { useCommunity } from '@/src/data/store';
import { Body, Button, Meta, TextLink, Title } from '@/src/ui/atoms';
import { Field } from '@/src/ui/molecules';
import { photos } from '@/src/ui/photos';
import { GuestTemplate } from '@/src/ui/templates';

export default function Porta() {
  const { ready, me } = useCommunity();
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  if (!ready) {
    return <GuestTemplate photo={photos.savigno}>{null}</GuestTemplate>;
  }
  if (me && !me.introSeen) return <Redirect href="/introduzione" />;
  if (me) return <Redirect href="/bacheca" />;

  return (
    <GuestTemplate photo={photos.savigno}>
      <Title>Questa comunità è su invito</Title>
      <Body>
        Non c’è un’iscrizione aperta né un profilo di prova. Se abiti da queste parti, chiedi un codice a chi è già
        dentro.
      </Body>
      <Field
        label="Codice invito"
        placeholder="incolla o scrivi il codice"
        value={code}
        onChangeText={(value) => {
          setCode(value);
          setError('');
        }}
        autoCapitalize="none"
        autoCorrect={false}
        error={error}
      />
      <Button
        label="Entra con l’invito"
        onPress={() => {
          const trimmed = code.trim();
          if (!trimmed) {
            setError('Manca il codice. Chiedilo a chi è già dentro.');
            return;
          }
          router.push(`/onboarding?codice=${encodeURIComponent(trimmed)}`);
        }}
      />
      <Meta>I primi codici li mette chi tiene la comunità. Poi chi è dentro invita un vicino.</Meta>
      <TextLink href="/onboarding">Ho già un link</TextLink>
    </GuestTemplate>
  );
}
