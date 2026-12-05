import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { useCommunity } from '@/src/data/store';
import { Body, Button, Note, TextLink, Title } from '@/src/ui/atoms';
import { CommunityMap } from '@/src/ui/CommunityMap';
import { Field } from '@/src/ui/molecules';
import { photos } from '@/src/ui/photos';
import { askPosition } from '@/src/ui/position';
import { GuestTemplate } from '@/src/ui/templates';

export default function Onboarding() {
  const params = useLocalSearchParams<{ codice?: string | string[] }>();
  const code = (Array.isArray(params.codice) ? params.codice[0] : params.codice ?? '').trim().toLowerCase();
  const { ready, me, board, previewInvite, join, exit } = useCommunity();
  const [name, setName] = useState('');
  const [place, setPlace] = useState('');
  const [about, setAbout] = useState('');
  const [draft, setDraft] = useState<{ lat: number; lng: number } | null>(null);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [invite, setInvite] = useState<{ valid: true; inviterName?: string } | { valid: false } | null>(
    code ? null : { valid: false },
  );

  useEffect(() => {
    if (!code) return;
    let cancel = false;
    void previewInvite(code).then((result) => {
      if (!cancel) setInvite(result);
    });
    return () => {
      cancel = true;
    };
  }, [code, previewInvite]);

  if (!ready) {
    return <GuestTemplate photo={photos.sav07}>{null}</GuestTemplate>;
  }

  if (me && !me.introSeen) return <Redirect href="/introduzione" />;
  if (me) {
    return (
      <GuestTemplate photo={photos.sav07}>
        <Title>Sei già dentro</Title>
        <Body>{`Sei ${me.name}. Per aprire un altro invito, esci.`}</Body>
        <Button label="Esci" kind="ghost" onPress={() => void exit()} />
      </GuestTemplate>
    );
  }

  if (!code) {
    return (
      <GuestTemplate photo={photos.sav07}>
        <Title>Manca l’invito</Title>
        <Body>Chiedi un link a una persona che è già dentro. Non c’è un’iscrizione aperta.</Body>
        <TextLink href="/">Torna all’ingresso</TextLink>
      </GuestTemplate>
    );
  }

  if (!invite) {
    return <GuestTemplate photo={photos.sav07}>{null}</GuestTemplate>;
  }

  if (!invite.valid) {
    return (
      <GuestTemplate photo={photos.sav07}>
        <Title>Questo invito non è valido</Title>
        <Body>Il codice non corrisponde a nessuno. Chiedi un link nuovo.</Body>
        <TextLink href="/">Torna all’ingresso</TextLink>
      </GuestTemplate>
    );
  }

  const who = invite.inviterName ? `Invito di ${invite.inviterName}. ` : '';

  return (
    <GuestTemplate photo={photos.sav07}>
      <Title>Entra con un invito</Title>
      <Body>{`${who}Nome, paese, due righe. Il punto sulla mappa è facoltativo.`}</Body>
      <Field label="Nome" value={name} onChangeText={setName} />
      <Field label="Dove abiti" hint="Il paese o la frazione bastano." value={place} onChangeText={setPlace} />
      <Field label="Cosa ti va di scambiare" value={about} onChangeText={setAbout} multiline />
      {placing ? <Body>Tocca la mappa nel punto che vuoi mostrare.</Body> : null}
      <CommunityMap
        placing={placing}
        draft={draft}
        people={board.people.map((person) => ({ ...person, self: false }))}
        onPlace={(lat, lng) => {
          setDraft({ lat, lng });
          setPlacing(false);
        }}
      />
      {draft ? <Body>Punto messo. Puoi spostarlo.</Body> : null}
      <Button
        label={placing ? 'Annulla il punto' : 'Metti un punto sulla mappa'}
        kind="ghost"
        onPress={() => setPlacing((value) => !value)}
      />
      <Button
        label="Usa la mia posizione"
        kind="ghost"
        onPress={() => {
          setError('');
          askPosition()
            .then((point) => {
              setDraft(point);
              setPlacing(false);
            })
            .catch((reason: Error) => setError(reason.message));
        }}
      />
      {error ? <Note>{error}</Note> : null}
      <Button
        label="Entra in Communia"
        onPress={() => {
          void join({
            name,
            place,
            about,
            lat: draft?.lat ?? null,
            lng: draft?.lng ?? null,
            inviteCode: code,
          }).then((result) => {
            if (!result.ok) setError(result.reason);
          });
        }}
      />
      <TextLink href="/">Non ho un invito</TextLink>
    </GuestTemplate>
  );
}
