import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { CommunityMap } from '@/src/ui/CommunityMap';
import { askPosition } from '@/src/ui/position';
import { styles } from '@/src/ui/theme';
import { Brand, Button, Field, Note, Page, TextLink } from '@/src/ui/ui';

export default function Onboarding() {
  const params = useLocalSearchParams<{ codice?: string | string[] }>();
  const code = (Array.isArray(params.codice) ? params.codice[0] : params.codice ?? '').trim().toLowerCase();
  const { ready, me, board, personByInvite, join, exit } = useCommunity();
  const [name, setName] = useState('');
  const [place, setPlace] = useState('');
  const [about, setAbout] = useState('');
  const [draft, setDraft] = useState<{ lat: number; lng: number } | null>(null);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  if (!ready) return <View style={styles.screen} />;

  if (me) {
    return (
      <Page>
        <Brand />
        <Text accessibilityRole="header" style={styles.h1}>
          Sei già dentro
        </Text>
        <Text style={styles.body}>
          Sei {me.name}. Per provare un invito, esci e riapri il link.
        </Text>
        <Button label="Esci" onPress={exit} />
      </Page>
    );
  }

  if (!code) {
    return (
      <Page>
        <Brand />
        <Text accessibilityRole="header" style={styles.h1}>
          Manca l’invito
        </Text>
        <Text style={styles.body}>Chiedi un link a una persona che è già dentro. Non c’è un’iscrizione aperta.</Text>
        <TextLink href="/">Torna all’ingresso</TextLink>
      </Page>
    );
  }

  const inviter = personByInvite(code);
  if (!inviter) {
    return (
      <Page>
        <Brand />
        <Text accessibilityRole="header" style={styles.h1}>
          Questo invito non è valido
        </Text>
        <Text style={styles.body}>Il codice non corrisponde a nessuno. Chiedi un link nuovo.</Text>
        <TextLink href="/">Torna all’ingresso</TextLink>
      </Page>
    );
  }

  return (
    <Page>
      <Brand />
      <Text accessibilityRole="header" style={styles.h1}>
        Entra con un invito
      </Text>
      <Text style={styles.lead}>
        Invito di {inviter.name}, {inviter.place}. Tre cose, poi sei dentro. Il punto sulla mappa è facoltativo e lo scegli tu.
      </Text>
      <Field label="Il tuo nome (obbligatorio)" value={name} onChangeText={setName} />
      <Field
        label="Dove abiti (obbligatorio)"
        hint="Il paese o la frazione bastano."
        value={place}
        onChangeText={setPlace}
      />
      <Field
        label="Cosa ti va di scambiare (obbligatorio)"
        value={about}
        onChangeText={setAbout}
        multiline
      />
      {placing ? <Text style={styles.body}>Tocca la mappa nel punto che vuoi mostrare.</Text> : null}
      <CommunityMap
        placing={placing}
        draft={draft}
        people={board.people.map((person) => ({ ...person, self: false }))}
        onPlace={(lat, lng) => {
          setDraft({ lat, lng });
          setPlacing(false);
        }}
      />
      {draft ? <Text style={styles.ok}>Punto messo. Puoi spostarlo di nuovo.</Text> : null}
      <Button
        label={placing ? 'Annulla il punto' : 'Metti un punto sulla mappa'}
        kind="secondary"
        onPress={() => setPlacing((value) => !value)}
      />
      <Button
        label="Usa la mia posizione"
        kind="secondary"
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
          const result = join({
            name,
            place,
            about,
            lat: draft?.lat ?? null,
            lng: draft?.lng ?? null,
            inviteCode: code,
          });
          if (!result.ok) setError(result.reason);
        }}
      />
      <TextLink href="/">Non ho un invito</TextLink>
    </Page>
  );
}
