import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { dataMode } from '@/src/data/config';
import { useCommunity } from '@/src/data/store';
import { formatHours, formatHoursPair, formatScore, formatWhen } from '@/src/domain/format';
import { kindLabel } from '@/src/domain/labels';
import { Shell } from '@/src/ui/Shell';
import { styles } from '@/src/ui/theme';
import { Button, Field, Note, TextLink } from '@/src/ui/ui';

export default function ProfiloScreen() {
  return (
    <Shell>
      <Profilo />
    </Shell>
  );
}

function Profilo() {
  const { me, board, saveProfile, setMyPoint, enterAs, exit, reset } = useCommunity();
  const [place, setPlace] = useState(me?.place ?? '');
  const [about, setAbout] = useState(me?.about ?? '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    setPlace(me?.place ?? '');
    setAbout(me?.about ?? '');
    setMessage('');
    setError('');
  }, [me?.id]);
  if (!me) return null;
  const saldo = me.hoursGiven - me.hoursReceived;
  const mine = board.exchanges
    .filter((exchange) => exchange.participantIds.includes(me.id))
    .sort((a, b) => (a.at < b.at ? 1 : -1));

  return (
    <View>
      <Text accessibilityRole="header" style={styles.h1}>
        {me.name}
      </Text>
      <Text style={styles.lead}>
        In comunità dal {formatWhen(me.joined, false)}. {me.place}.
      </Text>
      <View style={styles.row}>
        <View style={styles.stat}>
          <Text style={styles.meta}>Reputazione</Text>
          <Text style={styles.statNumber}>{me.feedbackCount === 0 ? '—' : `${formatScore(me.reputation)} su 5`}</Text>
          <Text style={styles.muted}>
            {me.feedbackCount === 0 ? 'Ancora nessun feedback' : `${me.feedbackCount} feedback`}
          </Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.meta}>Banca del tempo</Text>
          <Text style={styles.statNumber}>{formatHours(saldo)}</Text>
          <Text style={styles.muted}>{formatHoursPair(me.hoursGiven, me.hoursReceived)}</Text>
        </View>
      </View>
      <Text style={styles.body}>
        Il saldo sale quando dai ore e scende quando ne ricevi. Non è un debito in denaro. Un saldo negativo vuol dire che la comunità ti ha dato una mano.
      </Text>
      <TextLink href="/invita">Invita una persona</TextLink>
      <Text style={styles.section}>Il tuo punto</Text>
      <Text style={styles.body}>
        {me.lat == null ? 'Non hai ancora messo un punto.' : 'Il punto c’è. Puoi spostarlo quando vuoi: non deve essere la porta di casa.'}
      </Text>
      <TextLink href="/mappa">Scegli il punto sulla mappa</TextLink>
      {me.lat != null ? <Button label="Togli il punto" kind="secondary" onPress={() => setMyPoint(null)} /> : null}
      <Text style={styles.section}>Cosa racconti</Text>
      <Field label="Dove abiti" value={place} onChangeText={setPlace} />
      <Field label="Due righe" value={about} onChangeText={setAbout} multiline />
      {error ? <Note>{error}</Note> : null}
      {message ? <Text style={styles.ok}>{message}</Text> : null}
      <Button
        label="Salva il profilo"
        onPress={() => {
          const result = saveProfile({ place, about });
          if (!result.ok) {
            setError(result.reason);
            setMessage('');
            return;
          }
          setError('');
          setMessage('Profilo salvato.');
        }}
      />
      <Text style={styles.section}>Scambi a cui hai preso parte</Text>
      {mine.length === 0 ? <Text style={styles.body}>Ancora nessuno. Un messaggio non entra in questo elenco.</Text> : null}
      {mine.map((exchange) => {
        const otherId = exchange.participantIds.find((id) => id !== me.id);
        const other = board.people.find((person) => person.id === otherId);
        return (
          <Text key={exchange.id} style={styles.body}>
            {formatWhen(exchange.at, false)} · {kindLabel[exchange.kind]} · con {other?.name ?? 'qualcuno'} · {exchange.summary}
          </Text>
        );
      })}
      <Text style={styles.section}>Prototipo</Text>
      <Text style={styles.body}>
        {dataMode === 'supabase'
          ? 'Sorgente dati: Supabase.'
          : 'Sorgente dati: questo dispositivo. Supabase si collega con le chiavi del progetto, senza cambiare le schermate.'}
      </Text>
      <Text style={styles.body}>Per provare la chat dall’altra parte, entra con un altro profilo di esempio.</Text>
      {board.people
        .filter((person) => person.example && person.id !== me.id)
        .map((person) => (
          <Pressable key={person.id} accessibilityRole="button" onPress={() => enterAs(person.id)}>
            <Text style={styles.textLink}>Entra come {person.name}</Text>
          </Pressable>
        ))}
      <Button label="Esci" kind="secondary" onPress={exit} />
      <Button label="Ripristina i dati di esempio" kind="secondary" onPress={reset} />
    </View>
  );
}
