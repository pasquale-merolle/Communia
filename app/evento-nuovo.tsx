import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { parseItalianDateTime } from '@/src/domain/format';
import { classes } from '@/src/ui/classes';
import { Shell } from '@/src/ui/Shell';
import { Button, Field, Note, TextLink } from '@/src/ui/ui';

export default function EventoNuovoScreen() {
  return (
    <Shell>
      <Form />
    </Shell>
  );
}

function Form() {
  const { addEvent } = useCommunity();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [place, setPlace] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');

  return (
    <View>
      <TextLink href="/calendario">Torna al calendario</TextLink>
      <Text accessibilityRole="header" className={classes.h1}>
        Aggiungi un evento
      </Text>
      <Field label="Nome" value={title} onChangeText={setTitle} />
      <Field label="Giorno" hint="Scrivilo come 05/12/2026." value={date} onChangeText={setDate} />
      <Field label="Ora" hint="Ora di casa, per esempio 09:00." value={time} onChangeText={setTime} />
      <Field label="Luogo" value={place} onChangeText={setPlace} />
      <Field label="Che si fa" value={body} onChangeText={setBody} multiline />
      {error ? <Note>{error}</Note> : null}
      <Button
        label="Metti in calendario"
        onPress={() => {
          const at = parseItalianDateTime(date, time);
          if (!at) {
            setError('Scrivi il giorno come 05/12/2026 e l’ora come 09:00.');
            return;
          }
          const result = addEvent({ title, at, place, body });
          if (!result.ok) {
            setError(result.reason);
            return;
          }
          router.replace('/calendario');
        }}
      />
    </View>
  );
}
