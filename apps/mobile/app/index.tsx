import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';

import { useCommunity } from '@/src/data/store';
import { Body, Button, Meta, Note, TextLink, Title } from '@/src/ui/atoms';
import { Field } from '@/src/ui/molecules';
import { photos } from '@/src/ui/photos';
import { GuestTemplate } from '@/src/ui/templates';

export default function Porta() {
  const { ready, me, redeemInviteCode, roleRequired } = useCommunity();
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');

  if (!ready) {
    return <GuestTemplate photo={photos.savigno}>{null}</GuestTemplate>;
  }
  if (me && roleRequired) return <Redirect href="/scelta-ruolo" />;
  if (me && !me.introSeen) return <Redirect href="/introduzione" />;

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
          setTitle('');
        }}
        autoCapitalize="none"
        autoCorrect={false}
        error={error}
      />
      {title === 'Sei già in questa comunità' ? (
        <Note>{`${error} Apri il menu`}</Note>
      ) : title ? (
        <Note>{error}</Note>
      ) : null}
      <Button
        label="Entra con l’invito"
        onPress={() => {
          const trimmed = code.trim();
          if (!trimmed) {
            setError('Manca il codice. Chiedilo a chi è già dentro.');
            return;
          }
          if (me) {
            void redeemInviteCode(trimmed).then((result) => {
              if (result.ok) {
                router.replace(`/invito-registrato?comunita=${encodeURIComponent(result.communityName)}`);
                return;
              }
              setTitle(result.title ?? '');
              setError(result.reason);
            });
            return;
          }
          router.push(`/onboarding?codice=${encodeURIComponent(trimmed)}`);
        }}
      />
      {me ? <TextLink href="/bacheca">Torna alla bacheca</TextLink> : null}
      <Meta>I primi codici li mette chi tiene la comunità. Poi chi è dentro invita un vicino.</Meta>
      <TextLink href="/onboarding">Ho già un link</TextLink>
    </GuestTemplate>
  );
}